import { useEffect, useRef, useState } from "react";
import ThemeToggle from "./ThemeToggle";
import {
  MapPin, Mail, Phone, Settings, Bell, LogOut,
  ChevronRight, Star, CheckCircle, Truck, Edit3,
  ArrowLeft, XCircle, AlertCircle, Check, X, Package,
  LayoutGrid, Navigation, MessageSquare, Wrench
} from "lucide-react";
import { getMyProfile, getShipmentHistory, getRouteHistory, getVehicles } from "./services/profileService";
import { deleteVehicle } from "./services/vehicleService";
import { toastError, toastSuccess } from "./services/toastService";
import ConfirmDialog from "./ConfirmDialog";
import { logout } from "./services/authService";
import { resolveMediaUrl } from "./utils/media";
import "./Profile.css";

const BellIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M13.73 21a2 2 0 0 1-3.46 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const DefaultAvatar = () => (
  <svg width="100%" height="100%" viewBox="0 0 100 100" fill="none" aria-hidden="true">
    <circle cx="50" cy="50" r="50" fill="#f5f5f5" />
    <circle cx="50" cy="38" r="17" fill="#b3b3b3" />
    <path d="M16 87c5-16 19-24 34-24s29 8 34 24" fill="#b3b3b3" />
  </svg>
);

const statusStyles = {
  PENDING:     { color: "#f59e0b", bg: "#fff7ed", border: "#fde68a" },
  MATCHED:     { color: "#0e7490", bg: "#ecfeff", border: "#a5f3fc" },
  PICKED_UP:   { color: "#92400e", bg: "#fef9c3", border: "#fde68a" },
  IN_TRANSIT:  { color: "#1d4ed8", bg: "#eff6ff", border: "#bfdbfe" },
  DELIVERED:   { color: "#00c46a", bg: "#e8faf2", border: "#b2f0d4" },
  SCHEDULED:   { color: "#0f766e", bg: "#ecfdf5", border: "#99f6e4" },
  IN_PROGRESS: { color: "#f59e0b", bg: "#fff7ed", border: "#fde68a" },
  COMPLETED:   { color: "#00c46a", bg: "#e8faf2", border: "#b2f0d4" },
  Available:   { color: "#64748b", bg: "#f8fafc", border: "#cbd5e1" },
  FAILED:      { color: "#ef4444", bg: "#fff0f0", border: "#fecaca" },
  CANCELLED:   { color: "#ef4444", bg: "#fff0f0", border: "#fecaca" },
  Maintenance: { color: "#f59e0b", bg: "#fff7ed", border: "#fde68a" },
  ACTIVE:      { color: "#00c46a", bg: "#e8faf2", border: "#b2f0d4" },
};

function StatusBadge({ status }) {
  const s = statusStyles[status] || statusStyles.Available;
  return (
    <span
      className={`status-badge ${status}`}
      style={{
        border: `1px solid ${s.border}`,
        color: s.color,
        background: s.bg,
      }}
    >
      {status}
    </span>
  );
}

function HistoryIconBox({ type }) {
  const configs = {
    check: { bg: "#e8faf2", icon: <CheckCircle size={20} color="#00c46a" /> },
    truck: { bg: "#fff3e0", icon: <Truck size={20} color="#f59e0b" /> },
    box: { bg: "#94a3b8", icon: <Package size={20} color="#ffffff" /> },
    alert: { bg: "#fff0f0", icon: <AlertCircle size={20} color="#ef4444" /> },
  };
  const c = configs[type];
  return (
    <div style={{ width: 44, height: 44, borderRadius: 13, background: c.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
      {c.icon}
    </div>
  );
}

const HomeIcon = ({ active }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <path d="M3 12L12 3L21 12V21H15V15H9V21H3V12Z" stroke={active ? "#22c55e" : "#9ca3af"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const TruckIcon = ({ active }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <path d="M1 3h15v13H1zM16 8h4l3 3v5h-7V8z" stroke={active ? "#22c55e" : "#9ca3af"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="5.5" cy="18.5" r="2.5" stroke={active ? "#22c55e" : "#9ca3af"} strokeWidth="2" />
    <circle cx="18.5" cy="18.5" r="2.5" stroke={active ? "#22c55e" : "#9ca3af"} strokeWidth="2" />
  </svg>
);

const RouteIcon = ({ active }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <path d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z" stroke={active ? "#22c55e" : "#9ca3af"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ProfileIcon = ({ active }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="8" r="4" stroke={active ? "#22c55e" : "#9ca3af"} strokeWidth="2" />
    <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke={active ? "#22c55e" : "#9ca3af"} strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const getHistoryIconType = (status) => {
  if (status === "FAILED" || status === "CANCELLED") return "alert";
  if (status === "DELIVERED" || status === "COMPLETED") return "check";
  if (["PENDING", "MATCHED", "PICKED_UP", "IN_TRANSIT", "SCHEDULED", "IN_PROGRESS"].includes(status)) return "truck";
  return "box";
};

export default function Profile({ onNavigate, hasUnreadNotifications = false }) {
  const [page, setPage] = useState("profile");
  const [activeNav, setActiveNav] = useState("profile");
  const [selectedTruck, setSelectedTruck] = useState(null);
  const [userData, setUserData] = useState({
    type: "",
    verified: false,
    subscriptionTier: "Free",
    name: "",
    location: "",
    additionalLocations: [],
    rating: 0,
    reviews: 0,
    email: "",
    phone: "",
    profilePhoto: "",
  });
  const [historyItems, setHistoryItems] = useState([]);
  const [truckItems, setTruckItems] = useState([]);
  const [menuOpenIndex, setMenuOpenIndex] = useState(-1);
  const menuRef = useRef(null);

  useEffect(() => {
    if (menuOpenIndex === -1) return;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpenIndex(-1);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpenIndex]);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deletingVehicle, setDeletingVehicle] = useState(false);
  const [vehicleToDelete, setVehicleToDelete] = useState(null);

  const verified = Boolean(userData.verified);

  const handleLogout = async () => {
    try { await logout(); } catch {}
    finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      onNavigate?.("landing");
    }
  };

  const handleNav = (tab) => {
    setActiveNav(tab);
    if (!onNavigate) return;
    if (tab === "home") onNavigate("dashboard");
    if (tab === "shipments") onNavigate("shipments");
    if (tab === "routes") onNavigate("routes");
    if (tab === "profile") onNavigate("profile");
  };

  const handleHistoryItemClick = (item) => {
    if (!onNavigate || !item) return;
    if (item.type === "shipment") {
      if (item.rawId != null) onNavigate("shipmentDetails", { shipmentId: item.rawId });
      else onNavigate("shipments");
      return;
    }
    if (item.type === "route") {
      if (item.rawId != null) onNavigate("routeDetails", { routeId: item.rawId, from: "profile" });
      else onNavigate("routes");
      return;
    }
    onNavigate("routes");
  };

  useEffect(() => {
    let isMounted = true;

    const toHistoryStatusLabel = (status) => {
      const raw = String(status || "").trim().toLowerCase();
      if (raw.includes("pending")) return "PENDING";
      if (raw.includes("matched") || raw.includes("accept")) return "MATCHED";
      if (raw.includes("picked")) return "PICKED_UP";
      if (raw.includes("transit") || raw.includes("delivery")) return "IN_TRANSIT";
      if (raw.includes("delivered")) return "DELIVERED";
      if (raw.includes("complete")) return "COMPLETED";
      if (raw.includes("schedule")) return "SCHEDULED";
      if (raw.includes("progress")) return "IN_PROGRESS";
      if (raw.includes("cancel")) return "CANCELLED";
      if (raw.includes("fail")) return "FAILED";
      return "COMPLETED";
    };

    const loadProfileData = async () => {
      try {
        const [profile, historyResponse, routeHistoryResponse, vehiclesResponse] = await Promise.all([
          getMyProfile(),
          getShipmentHistory(),
          getRouteHistory(),
          getVehicles(),
        ]);

        if (!isMounted) return;

        const businessLocations = Array.isArray(profile?.business?.locations)
          ? profile.business.locations.map((value) => String(value || "").trim()).filter(Boolean)
          : [];
        const mainBusinessLocation = businessLocations[0] || "";
        const additionalBusinessLocations = businessLocations.slice(1);

        setUserData({
          type: String(profile?.type || ""),
          verified: Boolean(profile?.individual || profile?.business),
          subscriptionTier: profile?.subscription?.tier || "Free",
          name: profile?.displayName || "",
          location: profile?.individual?.location || mainBusinessLocation,
          additionalLocations: profile?.individual ? [] : additionalBusinessLocations,
          rating: Number(profile?.rating ?? 0),
          reviews: Number(profile?.reviews ?? 0),
          email: profile?.email || "",
          phone: profile?.phone || "",
          profilePhoto: typeof profile?.profile_Photo === "string" ? profile.profile_Photo.trim() : "",
        });

        const shipments = Array.isArray(historyResponse?.shipments)
          ? historyResponse.shipments
          : Array.isArray(historyResponse?.data)
          ? historyResponse.data
          : [];

        const normalizedHistory = shipments.map((item) => {
          const normalizedStatus = toHistoryStatusLabel(item?.status);
          const shipmentId = item?.shipment_ID || item?.id || null;
          const normalizedTitle =
            String(item?.title || "").trim() ||
            String(item?.shipmentName || "").trim() ||
            String(item?.name || "").trim() ||
            (item?.category ? `${item.category} Shipment` : "") ||
            (shipmentId ? `Shipment #${shipmentId}` : "Shipment");

          return {
            id: shipmentId || `ID-${Math.random().toString(36).slice(2, 7)}`,
            rawId: shipmentId,
            type: "shipment",
            title: normalizedTitle,
            date: item?.date || "Unknown date",
            kindLabel: "SHIPMENT",
            status: normalizedStatus,
            icon: getHistoryIconType(normalizedStatus),
          };
        });

        const routes = Array.isArray(routeHistoryResponse?.routes)
          ? routeHistoryResponse.routes
          : Array.isArray(routeHistoryResponse?.data)
          ? routeHistoryResponse.data
          : [];

        const normalizedRouteHistory = routes.map((item) => {
          const normalizedStatus = toHistoryStatusLabel(item?.status);
          const routeId = item?.route_ID || item?.id || null;
          const isRegionPost =
            String(item?.post_type || "").toUpperCase() === "REGION" ||
            (!item?.origin && !item?.destination && !!item?.region);
          const routeDate =
            String(item?.date_type || "").toUpperCase() === "INTERVAL"
              ? `${item?.interval_start || "Unknown start"} to ${item?.interval_end || "Unknown end"}`
              : item?.date || "Unknown date";
          const routeTitle =
            isRegionPost
              ? `Region: ${item?.region || "Unknown region"}`
              : item?.name ||
                item?.route_Name ||
                `${item?.origin || "Unknown origin"} -> ${item?.destination || "Unknown destination"}`;

          return {
            id: routeId || `R-${Math.random().toString(36).slice(2, 7)}`,
            rawId: routeId,
            type: "route",
            title: routeTitle,
            date: routeDate,
            kindLabel: isRegionPost ? "REGION POST" : "ORIGIN/DESTINATION",
            status: normalizedStatus,
            icon: getHistoryIconType(normalizedStatus),
          };
        });

        const mergedHistory = [...normalizedHistory, ...normalizedRouteHistory].sort((a, b) => {
          const aDate = Date.parse(a?.date || "");
          const bDate = Date.parse(b?.date || "");
          if (!Number.isNaN(aDate) && !Number.isNaN(bDate)) return bDate - aDate;
          const aId = Number(a?.rawId);
          const bId = Number(b?.rawId);
          if (!Number.isNaN(aId) && !Number.isNaN(bId)) return bId - aId;
          return 0;
        });

        setHistoryItems(mergedHistory);

        const vehicles = Array.isArray(vehiclesResponse?.vehicles)
          ? vehiclesResponse.vehicles
          : Array.isArray(vehiclesResponse?.data)
          ? vehiclesResponse.data
          : [];

        const normalizedTrucks = vehicles.map((vehicle, index) => {
          const hasActiveRoute = Array.isArray(vehicle?.routes)
            ? vehicle.routes.some((route) => ["SCHEDULED", "IN_PROGRESS"].includes(String(route?.status || "").toUpperCase()))
            : false;

          const photo = typeof vehicle?.photo === "string" ? vehicle.photo.trim() : "";

          return {
            name: vehicle?.vehicle_Name || `Vehicle ${index + 1}`,
            capacity: `${vehicle?.capacity ?? "-"} Tons`,
            status: hasActiveRoute ? "ACTIVE" : "Available",
            img: photo,
            hasPhoto: Boolean(photo),
            year: vehicle?.year || "-",
            plate: vehicle?.plate_Number || "-",
            driver: "-",
            trips: Array.isArray(vehicle?.routes) ? vehicle.routes.length : 0,
            fuel: "-",
            color: String(vehicle?.color || "").trim() || "-",
          };
        });

        setTruckItems(normalizedTrucks);
      } catch {
        if (!isMounted) return;
        setHistoryItems([]);
        setTruckItems([]);
      }
    };

    loadProfileData();
    return () => { isMounted = false; };
  }, []);

  const previewHistory = historyItems.slice(0, 3);
  const previewTrucks = truckItems.slice(0, 3);

  return (
    <div className="profile-root">
      <div className="profile-container">
        <div className="profile-desktop-wrap">
          <aside className="profile-desktop-sidebar">
            <div className="profile-desktop-user">
              <div className="profile-avatar-large">
                {userData.profilePhoto ? (
                  <img src={resolveMediaUrl(userData.profilePhoto)} alt="profile" />
                ) : (
                  <DefaultAvatar />
                )}
              </div>
              <div className="profile-desktop-name">{userData.name || "User"}</div>
              <div className="profile-desktop-email">{userData.email || "No email"}</div>
            </div>

            <div className="profile-desktop-divider" />

            <nav className="profile-desktop-nav">
              <button className="profile-desktop-link" onClick={() => onNavigate?.("dashboard")}><LayoutGrid size={18}/> Dashboard</button>
              <button className="profile-desktop-link" onClick={() => onNavigate?.("shipments")}><Truck size={18}/> Shipments</button>
              <button className="profile-desktop-link" onClick={() => onNavigate?.("routes")}><Navigation size={18}/> Routes</button>
              <button className="profile-desktop-link" onClick={() => onNavigate?.("vehicles")}><Truck size={18}/> Vehicles</button>
              <button className="profile-desktop-link" onClick={() => onNavigate?.("chat")}><MessageSquare size={18}/> Chat</button>
              <button className="profile-desktop-link" onClick={() => onNavigate?.("toolbox")}><Wrench size={18}/> Toolbox</button>
              <button className="profile-desktop-link" onClick={() => onNavigate?.("profileSettings")}><LayoutGrid size={18}/> Subscription</button>
              <button className="profile-desktop-link" onClick={() => onNavigate?.("profileSettings")}><Settings size={18}/> Settings</button>
            </nav>

            <div className="profile-desktop-divider" />

            <div className="profile-desktop-support">
              <div className="profile-support-top">
                <span className="profile-support-label">Need help?</span>
              </div>
              <div className="profile-support-title">Support 24/7</div>
              <button className="profile-desktop-support-btn" onClick={() => onNavigate?.("contact")}>Contact</button>
            </div>
          </aside>

          <section className="profile-desktop-main">
            <header className="profile-desktop-header">
              <div className="profile-desktop-brand">Wesselli</div>
              <div className="profile-desktop-actions">
                <ThemeToggle />
              </div>
            </header>

            <div className="profile-desktop-hero">
              <div className="profile-desktop-hero-left">
                <div className={`avatar-ring ${verified ? "verified" : "unverified"}`}>
                  {userData.profilePhoto ? <img src={resolveMediaUrl(userData.profilePhoto)} alt="profile" className="avatar-img" /> : <DefaultAvatar />}
                </div>
                <div>
                  <h2 className="profile-desktop-title">{userData.name || "User"}</h2>
                  <p className="profile-desktop-sub"><MapPin size={13}/> {userData.location || "Location not provided"}</p>
                  <p className="profile-desktop-rating"><Star size={13} fill="#22c55e" color="#22c55e"/> {userData.rating}/5 ({userData.reviews} reviews)</p>
                </div>
              </div>
              <button className="profile-desktop-edit" onClick={() => onNavigate?.("editProfile")}><Edit3 size={14}/> Edit Profile</button>
            </div>

            <div className="profile-desktop-grid">
              <div className="profile-desktop-card">
                <h3 className="profile-desktop-card-title"><Mail size={16}/> Contact Information</h3>
                <div className="profile-desktop-contact-item"><Mail size={14}/> {userData.email || "No email"}</div>
                <div className="profile-desktop-contact-item"><Phone size={14}/> {userData.phone || "No phone"}</div>
                <div className="profile-desktop-contact-item"><MapPin size={14}/> {userData.location || "No location"}</div>
              </div>

              <div className="profile-desktop-card profile-desktop-history">
                <h3 className="profile-desktop-card-title"><Package size={16}/> Shipment History</h3>
                <div className="profile-desktop-table-head">
                  <span>Shipment ID</span><span>Destination</span><span>Date</span><span>Status</span>
                </div>
                {previewHistory.map((item) => (
                  <div key={`${item.type}-${item.id}`} className="profile-desktop-table-row" onClick={() => handleHistoryItemClick(item)}>
                    <span>#{item.id}</span>
                    <span>{item.title}</span>
                    <span>{item.date}</span>
                    <span><StatusBadge status={item.status} /></span>
                  </div>
                ))}
                <button className="profile-desktop-view-all" onClick={() => setPage("allHistory")}>View All Shipments</button>
              </div>

              <div className="profile-desktop-card profile-desktop-trucks">
                <h3 className="profile-desktop-card-title"><Truck size={16}/> My Trucks</h3>
                {previewTrucks.length === 0 ? (
                  <p className="profile-desktop-empty">No vehicles</p>
                ) : previewTrucks.map((t, i) => (
                  <div key={i} className="profile-desktop-truck-row" onClick={() => { setSelectedTruck(t); setPage("truckDetail"); }}>
                    <span>{t.name}</span>
                    <StatusBadge status={t.status} />
                  </div>
                ))}
              </div>

              <div className="profile-desktop-card profile-desktop-add-vehicle">
                <h3 className="profile-desktop-card-title"><Truck size={16}/> Add Vehicle</h3>
                <p className="profile-desktop-kpi-text">Add a new truck to your fleet and assign it to routes.</p>
                <button className="profile-desktop-add-btn" onClick={() => onNavigate?.("vehicle")}>+ Add Vehicle</button>
              </div>

              <div className="profile-desktop-card profile-desktop-kpi">
                <h3 className="profile-desktop-card-title">Logistics Efficiency</h3>
                <p className="profile-desktop-kpi-text">You've completed {Math.min(99, historyItems.length * 4)}% more deliveries this month.</p>
                <div className="profile-desktop-kpi-grid">
                  <div><strong>{historyItems.length}</strong><span>Deliveries</span></div>
                  <div><strong>{Math.max(80, Math.round(userData.rating * 20))}%</strong><span>Reliability</span></div>
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="profile-mobile-wrap">
          <div className="profile-header">
            <span className="header-title">MY PROFILE</span>
            <div className="header-actions">
              <ThemeToggle />
              <button type="button" aria-label="Notifications" onClick={() => onNavigate("notifications")} className="dark-toggle bell-wrapper">
                <BellIcon />
                {hasUnreadNotifications && <span className="bell-dot" />}
              </button>
            </div>
          </div>

          <div className="profile-avatar-section">
            <div className="avatar-wrapper">
              <div className={`avatar-ring ${verified ? "verified" : "unverified"}`}>
                {userData.profilePhoto ? <img src={resolveMediaUrl(userData.profilePhoto)} alt="profile" className="avatar-img" /> : <DefaultAvatar />}
              </div>
              <div className="avatar-badge">
                {verified ? <Check size={13} color="#22c55e" /> : <X size={13} color="#ef4444" />}
              </div>
            </div>
            <div className={`verified-pill ${verified ? "verified" : "unverified"}`}>
              {verified ? <CheckCircle size={13} color="#22c55e" /> : <XCircle size={13} color="#ef4444" />}
              <span className={`verified-pill-text ${verified ? "verified" : "unverified"}`}>{verified ? "Verified" : "Not Verified"}</span>
            </div>
            <h2 className="profile-name">{userData.name || "User"}</h2>
            <div className="profile-location">
              <MapPin size={14} color="var(--text-secondary)" />
              <span className="profile-location-text">{userData.location || "Location not provided"}</span>
            </div>
            <div className="rating-pill">
              <Star size={14} color="#22c55e" fill="#22c55e" />
              <span className="rating-text">{userData.rating}/5</span>
              <span className="rating-count">({userData.reviews})</span>
            </div>
            <button className="edit-btn" onClick={() => onNavigate?.("editProfile")} type="button"><Edit3 size={15} /> EDIT PROFILE</button>
          </div>

          <div className="spacer" />

          <div className="profile-card">
            <div className="contact-header">
              <div className="contact-icon-box"><Mail size={14} color="#22c55e" /></div>
              <span className="contact-title">Contact Information</span>
            </div>
            <div className="contact-row">
              <div className="contact-row-left"><div className="contact-icon-circle"><Mail size={16} color="#22c55e" /></div><span className="contact-value">{userData.email || "No email"}</span></div>
            </div>
            <div className="contact-row">
              <div className="contact-row-left"><div className="contact-icon-circle"><Phone size={16} color="#22c55e" /></div><span className="contact-value">{userData.phone || "No phone"}</span></div>
            </div>
          </div>

          <div className="spacer" />

          <div className="profile-card">
            <div className="section-header">
              <span className="section-title">History</span>
              <button className="view-all-btn" onClick={() => setPage("allHistory")}>VIEW ALL</button>
            </div>
            {previewHistory.map((item, i) => (
              <div key={i} className="history-row" onClick={() => handleHistoryItemClick(item)}>
                <div className="history-info">
                  <HistoryIconBox type={item.icon} />
                  <div>
                    <div className="history-title">{item.title}</div>
                    <div className="history-meta">{item.date} • #{item.id}</div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <StatusBadge status={item.status} />
                  <ChevronRight size={14} color="var(--text-secondary)" />
                </div>
              </div>
            ))}
          </div>

          <div className="spacer" />

          <div className="profile-card">
            <div className="section-header">
              <span className="section-title">My Trucks</span>
              <button className="view-all-btn" onClick={() => setPage("allTrucks")}>VIEW ALL</button>
            </div>
            {previewTrucks.map((truck, i) => (
              <div key={i} className="truck-row" onClick={() => { setSelectedTruck(truck); setPage("truckDetail"); }}>
                <div className="truck-info">
                  {truck.hasPhoto ? (
                    <img src={resolveMediaUrl(truck.img)} alt={truck.name} style={{ width: 52, height: 52, borderRadius: 13, objectFit: "cover" }} />
                  ) : (
                    <div style={{ width: 52, height: 52, borderRadius: 13, background: "rgba(148, 163, 184, 0.18)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Truck size={24} color="#94a3b8" />
                    </div>
                  )}
                  <div>
                    <div className="truck-name">{truck.name}</div>
                    <div className="truck-capacity">Capacity: {truck.capacity}</div>
                  </div>
                </div>
                <div className="truck-right">
                  <StatusBadge status={truck.status} />
                  <ChevronRight size={14} color="var(--text-secondary)" />
                </div>
              </div>
            ))}

            <button
              style={{
                width: "100%",
                marginTop: 14,
                background: "#22c55e",
                border: "none",
                color: "#ffffff",
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
                padding: "12px 14px",
                borderRadius: 12,
                letterSpacing: "0.6px",
              }}
              onClick={() => onNavigate?.("vehicle")}
            >
              ADD VEHICLE
            </button>
          </div>

          <div className="spacer" />

          <div className="profile-card" style={{ padding: 0 }}>
            <div className="settings-row" onClick={() => onNavigate("profileSettings")}>
              <div className="settings-row-left"><Settings size={18} color="var(--text-secondary)" /><span className="settings-label">Settings</span></div>
              <ChevronRight size={16} color="var(--text-secondary)" />
            </div>
            <div className="settings-row" onClick={handleLogout}>
              <div className="settings-row-left"><LogOut size={18} color="#ef4444" /><span className="settings-label red">Logout</span></div>
              <ChevronRight size={16} color="#ef4444" />
            </div>
          </div>

          <div className="sh-bottom-nav">
            <button className={`sh-nav-item ${activeNav === "home" ? "sh-nav-item--active" : ""}`} onClick={() => handleNav("home")} type="button"><HomeIcon active={activeNav === "home"} /><span>HOME</span></button>
            <button className={`sh-nav-item ${activeNav === "shipments" ? "sh-nav-item--active" : ""}`} onClick={() => handleNav("shipments")} type="button"><TruckIcon active={activeNav === "shipments"} /><span>SHIPMENTS</span></button>
            <button className={`sh-nav-item ${activeNav === "routes" ? "sh-nav-item--active" : ""}`} onClick={() => handleNav("routes")} type="button"><RouteIcon active={activeNav === "routes"} /><span>ROUTES</span></button>
            <button className={`sh-nav-item ${activeNav === "profile" ? "sh-nav-item--active" : ""}`} onClick={() => handleNav("profile")} type="button"><ProfileIcon active={activeNav === "profile"} /><span>PROFILE</span></button>
          </div>
        </div>
      </div>
    </div>
  );
}