import React, { useEffect, useState, useCallback } from "react";
import ThemeToggle from "./ThemeToggle";
import logoSvg from "./photo/Logo.svg";
import "./Dashboard.css";

const API_URL = process.env.REACT_APP_API_URL;
const DASHBOARD_STATS_ENDPOINT = "/dashboard/stats";
const CONTACTS_ENDPOINT        = "/api/chat/contacts";
const MESSAGES_ENDPOINT        = "/api/chat/messages";

// ─── Icons ────────────────────────────────────────────────────────────────────

const BellIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M13.73 21a2 2 0 0 1-3.46 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const ChatIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M8 10h8M8 14h5" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

const HomeIcon = ({ active }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <path d="M3 12L12 3L21 12V21H15V15H9V21H3V12Z"
      stroke={active ? "#22c55e" : "#9ca3af"}
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      fill={active ? "rgba(34,197,94,0.1)" : "none"}/>
  </svg>
);

const TruckIcon = ({ active }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <path d="M1 3h15v13H1z" stroke={active ? "#22c55e" : "#9ca3af"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M16 8h4l3 3v5h-7V8z" stroke={active ? "#22c55e" : "#9ca3af"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="5.5" cy="18.5" r="2.5" stroke={active ? "#22c55e" : "#9ca3af"} strokeWidth="2"/>
    <circle cx="18.5" cy="18.5" r="2.5" stroke={active ? "#22c55e" : "#9ca3af"} strokeWidth="2"/>
  </svg>
);

const RouteIcon = ({ active }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <path d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z"
      stroke={active ? "#22c55e" : "#9ca3af"}
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const ProfileIcon = ({ active }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="8" r="4" stroke={active ? "#22c55e" : "#9ca3af"} strokeWidth="2"/>
    <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke={active ? "#22c55e" : "#9ca3af"} strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

const ClockIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" style={{ marginRight: 4 }}>
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2"/>
    <path d="M12 7v5l3 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

const PlusIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="9" stroke="white" strokeWidth="2"/>
    <path d="M12 8v8M8 12h8" stroke="white" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

const ArrowRightIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path d="M9 18l6-6-6-6" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

// ─── Helper ───────────────────────────────────────────────────────────────────

const getToken = () => localStorage.getItem("token");

// ─── Dashboard ────────────────────────────────────────────────────────────────

export default function Dashboard({
  onNavigate,
  userName = "User",
  userRole = "USER",
  currentUserId,                 // ← pass logged-in user ID from parent
  hasUnreadNotifications = false,
}) {
  const [activeTab, setActiveTab] = useState("home");

  // Dashboard stats
  const [activeShipments, setActiveShipments] = useState(0);
  const [activeRoutes,    setActiveRoutes]    = useState(0);
  const [isStatsLoading,  setIsStatsLoading]  = useState(true);
  const [statsError,      setStatsError]      = useState("");

  // Unread messages count
  const [unreadMessages,  setUnreadMessages]  = useState(0);

  // ── Fetch dashboard stats ────────────────────────────────────────────────────
  useEffect(() => {
    let isMounted = true;
    const fetchStats = async () => {
      setIsStatsLoading(true);
      setStatsError("");
      try {
        const res = await fetch(`${API_URL}${DASHBOARD_STATS_ENDPOINT}`, {
          headers: {
            "Content-Type": "application/json",
            ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
          },
        });
        if (!res.ok) throw new Error(`${res.status}`);
        const data = await res.json();
        if (!isMounted) return;
        setActiveShipments(Number.isFinite(Number(data?.activeShipments)) ? Number(data.activeShipments) : 0);
        setActiveRoutes   (Number.isFinite(Number(data?.activeRoutes))    ? Number(data.activeRoutes)    : 0);
      } catch {
        if (!isMounted) return;
        setStatsError("Could not load latest stats.");
      } finally {
        if (isMounted) setIsStatsLoading(false);
      }
    };
    fetchStats();
    return () => { isMounted = false; };
  }, []);

  // ── Fetch unread message count ───────────────────────────────────────────────
  // Strategy: get all contacts, then for each contact fetch messages where
  // toUser = currentUserId (messages sent TO me), count unread ones.
  // We use the contact.unread field if your backend returns it,
  // otherwise fall back to counting messages per contact.
  const fetchUnreadCount = useCallback(async () => {
    if (!currentUserId) return;
    try {
      const res = await fetch(`${API_URL}${CONTACTS_ENDPOINT}`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (!res.ok) return;
      const contacts = await res.json();

      // ── Option A: backend already returns unread count per contact ──────────
      // Use this if your Contact model has an `unread` field
      const totalFromContacts = contacts.reduce((sum, c) => sum + (Number(c.unread) || 0), 0);
      if (totalFromContacts > 0 || contacts.every(c => c.unread !== undefined)) {
        setUnreadMessages(totalFromContacts);
        return;
      }

      // ── Option B: fetch messages per contact and count unread ───────────────
      // Use this if Contact has no unread field — fetches messages for each contact
      // where toUser = currentUserId (messages sent TO me), checks read status
      const counts = await Promise.all(
        contacts.map(async (contact) => {
          try {
            const mRes = await fetch(`${API_URL}${MESSAGES_ENDPOINT}`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${getToken()}`,
              },
              // fromUser = the contact (sender), toUser = me (receiver)
              body: JSON.stringify({
                fromUser: contact.userId ?? contact.id,
                toUser: currentUserId,
              }),
            });
            if (!mRes.ok) return 0;
            const msgs = await mRes.json();
            // Count messages that are unread (adjust field name to match your Message schema)
            return msgs.filter(m => m.read === false || m.isRead === false || m.seen === false).length;
          } catch {
            return 0;
          }
        })
      );
      setUnreadMessages(counts.reduce((a, b) => a + b, 0));
    } catch {
      // silently ignore — badge just won't show
    }
  }, [currentUserId]);

  // Fetch on mount + poll every 30 seconds (like Facebook)
  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30_000);
    return () => clearInterval(interval);
  }, [fetchUnreadCount]);

  // ── Navigation ───────────────────────────────────────────────────────────────
  const handleNav = (tab) => {
    setActiveTab(tab);
    if (tab === "shipments") onNavigate("shipments");
    if (tab === "routes")    onNavigate("routes");
    if (tab === "profile")   onNavigate("profile");
  };

  const handleChatClick = () => {
    setUnreadMessages(0); // optimistically clear badge when user opens chat
    onNavigate("chat");
  };

  const shipmentLabel = activeShipments === 1 ? "shipment" : "shipments";
  const routeLabel    = activeRoutes    === 1 ? "route"    : "routes";
  const isAdmin       = String(userRole || "").toUpperCase() === "ADMIN";

  // Cap badge display at 99+
  const badgeLabel = unreadMessages > 99 ? "99+" : String(unreadMessages);

  return (
    <div className="db-screen">
      <div className="db-container">

        {/* ── Header ── */}
        <div className="db-header">
          <div className="db-logo-row">
            <div className="db-logo-box">
              <img src={logoSvg} alt="Wesselli logo" className="db-logo-mark" />
            </div>
            <span className="db-brand">WESSELLI</span>
          </div>

          <div className="db-header-icons">
            {/* Chat button with unread badge */}
            <button
              className="db-icon-btn db-chat"
              onClick={handleChatClick}
              title="Open chat"
              style={{ position: "relative" }}
            >
              <ChatIcon />
              {unreadMessages > 0 && (
                <span
                  style={{
                    position: "absolute",
                    top: "-6px",
                    right: "-6px",
                    minWidth: "18px",
                    height: "18px",
                    padding: "0 4px",
                    borderRadius: "9px",
                    background: "#ef4444",
                    color: "#fff",
                    fontSize: "10px",
                    fontWeight: "600",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    lineHeight: 1,
                    border: "2px solid var(--db-bg, #fff)",
                    pointerEvents: "none",
                  }}
                >
                  {badgeLabel}
                </span>
              )}
            </button>

            {/* Notifications */}
            <button
              className="db-icon-btn db-bell"
              onClick={() => onNavigate("notifications")}
              title="Notifications"
            >
              <BellIcon />
              {hasUnreadNotifications && <span className="db-notif-dot" />}
            </button>

            <ThemeToggle />
          </div>
        </div>

        {/* ── Body ── */}
        <div className="db-body">

          {/* Greeting */}
          <div className="db-greeting">
            <h1 className="db-greeting-title">Hello, {userName}!</h1>
            <p className="db-greeting-sub">Welcome back to your logistics dashboard.</p>
          </div>

          {/* CTA */}
          <button className="db-cta-btn" onClick={() => onNavigate("createShipment")}>
            <span className="db-cta-icon"><PlusIcon /></span>
            Post a New Shipment
            <span className="db-cta-arrow"><ArrowRightIcon /></span>
          </button>

          {/* Admin card */}
          {isAdmin && (
            <div className="db-card" onClick={() => onNavigate("adminPanel")}>
              <div
                className="db-card-img"
                style={{
                  backgroundImage: 'url("https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=900&q=80")',
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              />
              <div className="db-card-body">
                <div className="db-card-row">
                  <h3 className="db-card-title">Admin Panel</h3>
                  <span className="db-badge db-badge--transit">ADMIN</span>
                </div>
                <p className="db-card-desc">Manage users, routes, shipments, and more.</p>
                <p className="db-card-time"><ClockIcon />Administrative controls</p>
                <button className="db-view-btn">Open</button>
              </div>
            </div>
          )}

          {/* Subscription card */}
          <div className="db-card" onClick={() => onNavigate("subscription")}>
            <div
              className="db-card-img"
              style={{
                backgroundImage: 'url("https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&q=80")',
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            />
            <div className="db-card-body">
              <div className="db-card-row">
                <h3 className="db-card-title">Subscription Plans</h3>
                <span className="db-badge db-badge--transit">UPGRADE</span>
              </div>
              <p className="db-card-desc">Unlock premium features with our flexible plans.</p>
              <p className="db-card-time"><ClockIcon />Choose your momentum</p>
              <button className="db-view-btn">View Plans</button>
            </div>
          </div>

          {/* Active Shipments card */}
          <div className="db-card" onClick={() => onNavigate("activeShipments")}>
            <div className="db-card-img db-card-img--containers" />
            <div className="db-card-body">
              <div className="db-card-row">
                <h3 className="db-card-title">Active Shipments</h3>
                <span className="db-badge db-badge--transit">IN TRANSIT</span>
              </div>
              <p className="db-card-desc">
                You have{" "}
                <strong>{isStatsLoading ? "..." : `${activeShipments} ${shipmentLabel}`}</strong>{" "}
                currently moving.
              </p>
              <p className="db-card-time"><ClockIcon />{statsError || "Live from backend"}</p>
              <button className="db-view-btn">View Details</button>
            </div>
          </div>

          {/* Active Routes card */}
          <div className="db-card" onClick={() => onNavigate("activeRoutes")}>
            <div className="db-card-img db-card-img--truck" />
            <div className="db-card-body">
              <h3 className="db-card-title">Active Routes</h3>
              <p className="db-card-desc">
                You have{" "}
                <strong>{isStatsLoading ? "..." : `${activeRoutes} ${routeLabel}`}</strong>{" "}
                currently published.
              </p>
              <p className="db-card-time"><ClockIcon />{statsError || "Live from backend"}</p>
              <button className="db-view-btn">View Details</button>
            </div>
          </div>

        </div>

        {/* ── Bottom Nav ── */}
        <div className="db-bottom-nav">
          <button
            className={`db-nav-item ${activeTab === "home" ? "db-nav-item--active" : ""}`}
            onClick={() => handleNav("home")}
          >
            <HomeIcon active={activeTab === "home"} />
            <span>HOME</span>
          </button>

          <button
            className={`db-nav-item ${activeTab === "shipments" ? "db-nav-item--active" : ""}`}
            onClick={() => handleNav("shipments")}
          >
            <TruckIcon active={activeTab === "shipments"} />
            <span>SHIPMENTS</span>
          </button>

          <button
            className={`db-nav-item ${activeTab === "routes" ? "db-nav-item--active" : ""}`}
            onClick={() => handleNav("routes")}
          >
            <RouteIcon active={activeTab === "routes"} />
            <span>ROUTES</span>
          </button>

          <button
            className={`db-nav-item ${activeTab === "profile" ? "db-nav-item--active" : ""}`}
            onClick={() => handleNav("profile")}
          >
            <ProfileIcon active={activeTab === "profile"} />
            <span>PROFILE</span>
          </button>
        </div>

      </div>
    </div>
  );
}