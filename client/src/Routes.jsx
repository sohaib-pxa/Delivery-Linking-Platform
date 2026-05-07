import React, { useEffect, useMemo, useState, useRef, useCallback } from "react";
import ThemeToggle from "./ThemeToggle";
import logoSvg from "./photo/Logo.svg";
import "./Routes.css";
import { getRoutes } from "./services/routeService";
import { getMyProfile } from "./services/profileService";
import { getNotifications } from "./services/notificationService";
import API_URL, { getAuthHeaders, requestJson } from "./services/http";
import { toastError } from "./services/toastService";
import { resolveMediaUrl } from "./utils/media";
import { ALGERIAN_CITIES as algerianCities } from "./constants/algerianCities";

const VEHICLE_TYPES = [
  { vehicle: "Small Van",          vehicleFr: "Camionnette",       icon: "🚐" },
  { vehicle: "Fourgon",            vehicleFr: "Fourgon",           icon: "🚚" },
  { vehicle: "Closed Box Van",     vehicleFr: "Fourgon Fermé",     icon: "🚛" },
  { vehicle: "Refrigerated Truck", vehicleFr: "Frigo",             icon: "❄️" },
  { vehicle: "Open-Slat Truck",    vehicleFr: "Maraîcher",         icon: "🌿" },
  { vehicle: "Dropside Truck",     vehicleFr: "Camion à ridelles", icon: "🏗️" },
  { vehicle: "Semi-trailer",       vehicleFr: "Semi-remorque",     icon: "🚜" },
  { vehicle: "Tanker",             vehicleFr: "Citerne",           icon: "🛢️" },
  { vehicle: "Livestock Carrier",  vehicleFr: "Camion à Bétail",   icon: "🐄" },
  { vehicle: "Tow Truck",          vehicleFr: "Dépanneuse",        icon: "🔧" },
  { vehicle: "Flatbed Truck",      vehicleFr: "Plateau",           icon: "🛻" },
  { vehicle: "Tipper Truck",       vehicleFr: "Benne",             icon: "⛏️" },
  { vehicle: "Crane Truck",        vehicleFr: "Camion Grue",       icon: "🏗️" },
  { vehicle: "Concrete Mixer",     vehicleFr: "Toupie / Malaxeur", icon: "🔄" },
  { vehicle: "Car Transporter",    vehicleFr: "Porte-voiture",     icon: "🚗" },
  { vehicle: "Motorcycle Courier", vehicleFr: "Coursier Moto",     icon: "🏍️" },
  { vehicle: "Pickup Truck",       vehicleFr: "Pick-up",           icon: "🛻" },
  { vehicle: "Container Truck",    vehicleFr: "Porte-conteneur",   icon: "📦" },
  { vehicle: "Bulk Carrier",       vehicleFr: "Vrac",              icon: "⚙️" },
  { vehicle: "Medical Transport",  vehicleFr: "Transport Médical", icon: "🏥" },
];

const SORT_OPTIONS = [
  { value: "price",    label: "Price" },
  { value: "created",  label: "Date created" },
  { value: "shipment", label: "Shipment date" },
  { value: "shipping", label: "Shipping date" },
];

// ─── CityAutocomplete ─────────────────────────────────────────────────────────
const CityAutocomplete = ({ onSelect, placeholder, excludes = [] }) => {
  const [inputValue, setInputValue] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target))
        setShowSuggestions(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleInputChange = (e) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    setSelectedIndex(-1);
    if (newValue.length > 0) {
      const filtered = algerianCities
        .filter((city) => city.toLowerCase().includes(newValue.toLowerCase()) && !excludes.includes(city));
      setSuggestions(filtered.slice(0, 10));
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleSelectCity = (city) => {
    onSelect(city);
    setInputValue("");
    setSuggestions([]);
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (!showSuggestions || suggestions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === "Enter" && selectedIndex >= 0) {
      e.preventDefault();
      handleSelectCity(suggestions[selectedIndex]);
    } else if (e.key === "Escape") {
      setShowSuggestions(false);
    }
  };

  return (
    <div className="routes-filter-autocomplete" ref={wrapperRef}>
      <div className="routes-city-search-box">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
          <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2"/>
          <path d="M21 21l-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
        </svg>
        <input
          ref={inputRef}
          type="text"
          className="routes-city-search-input"
          placeholder={placeholder}
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => inputValue.length > 0 && setShowSuggestions(true)}
          autoComplete="off"
        />
      </div>
      {showSuggestions && suggestions.length > 0 && (
        <ul className="routes-filter-suggestions">
          {suggestions.map((city, index) => (
            <li
              key={city}
              className={`routes-filter-suggestion-item ${index === selectedIndex ? "selected" : ""}`}
              onClick={() => handleSelectCity(city)}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="2"/>
                <path d="M12 2C8.13 2 5.13 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" stroke="currentColor" strokeWidth="2"/>
              </svg>
              <span>{city}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

// ─── Icons ────────────────────────────────────────────────────────────────────
const BellIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M13.73 21a2 2 0 0 1-3.46 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const HomeIcon = ({ active }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <path d="M3 12L12 3L21 12V21H15V15H9V21H3V12Z" stroke={active ? "var(--app-green)" : "#9ca3af"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const TruckIcon = ({ active }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <path d="M1 3h15v13H1zM16 8h4l3 3v5h-7V8z" stroke={active ? "var(--app-green)" : "#9ca3af"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="5.5" cy="18.5" r="2.5" stroke={active ? "var(--app-green)" : "#9ca3af"} strokeWidth="2" />
    <circle cx="18.5" cy="18.5" r="2.5" stroke={active ? "var(--app-green)" : "#9ca3af"} strokeWidth="2" />
  </svg>
);
const RouteIcon = ({ active }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <path d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z" stroke={active ? "var(--app-green)" : "#9ca3af"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const ProfileIcon = ({ active }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="8" r="4" stroke={active ? "var(--app-green)" : "#9ca3af"} strokeWidth="2" />
    <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke={active ? "var(--app-green)" : "#9ca3af"} strokeWidth="2" strokeLinecap="round" />
  </svg>
);

// ─── Helpers ──────────────────────────────────────────────────────────────────
const normalizeStatus = (status) => {
  const raw = String(status || "").toLowerCase().trim();
  if (!raw) return "SCHEDULED";
  if (raw.includes("schedule")) return "SCHEDULED";
  if (raw.includes("progress")) return "IN_PROGRESS";
  if (raw.includes("complete") || raw.includes("done")) return "COMPLETED";
  if (raw.includes("cancel")) return "CANCELLED";
  return String(status || "").trim().toUpperCase().replace(/\s+/g, "_");
};

const formatRouteStatus = (value) => {
  switch (value) {
    case "SCHEDULED": return "Scheduled";
    case "IN_PROGRESS": return "In Progress";
    case "COMPLETED": return "Completed";
    case "CANCELLED": return "Cancelled";
    default: {
      const text = String(value || "").replace(/_/g, " ").trim();
      return text ? text.charAt(0).toUpperCase() + text.slice(1).toLowerCase() : "Unknown";
    }
  }
};

const toStatusKey = (value) => String(value || "").toLowerCase().replace(/[^a-z0-9]+/g, "-");

const STATUS_BORDER_COLORS = {
  scheduled: "var(--app-green)",
  "in-progress": "#f59e0b",
  in_progress: "#f59e0b",
  completed: "#1d4ed8",
  cancelled: "#ef4444",
  failed: "#ef4444",
};
const getStatusBorderColor = (status) => STATUS_BORDER_COLORS[toStatusKey(status)] || "var(--app-green)";

const parseDateInput = (value) => {
  const raw = String(value || "").trim();
  if (!raw) return null;
  const isoMatch = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (isoMatch) {
    const year = Number(isoMatch[1]), month = Number(isoMatch[2]), day = Number(isoMatch[3]);
    const date = new Date(year, month - 1, day);
    if (date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day) return date;
    return null;
  }
  const dmyMatch = raw.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/);
  if (!dmyMatch) return null;
  const day = Number(dmyMatch[1]), month = Number(dmyMatch[2]), year = Number(dmyMatch[3]);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return date;
};

const parseItemDateValue = (value) => {
  if (!value) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value.getTime();
  if (typeof value === "string") { const parsed = parseDateInput(value); if (parsed) return parsed.getTime(); }
  const date = new Date(value);
  if (!Number.isNaN(date.getTime())) return date.getTime();
  return null;
};

const formatCreatedAt = (createdAt) => {
  if (!createdAt) return "No date";
  try {
    const date = new Date(createdAt);
    const diffDays = Math.floor((Date.now() - date) / 86400000);
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return date.toLocaleDateString();
  } catch { return "No date"; }
};

const formatTimeAgo = (value) => {
  if (!value) return "";
  const time = new Date(value).getTime();
  if (Number.isNaN(time)) return "";
  const diff = Date.now() - time;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days > 1 ? "s" : ""} ago`;
};

const formatDateOnly = (value) => {
  if (!value) return "";
  const text = String(value);
  const [datePart] = text.split("T");
  return datePart || text;
};

const formatShortMonth = (dateValue) => {
  if (!dateValue) return { month: "--", day: "--" };
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return { month: "--", day: "--" };
  return {
    month: date.toLocaleDateString(undefined, { month: "short" }),
    day: date.toLocaleDateString(undefined, { day: "2-digit" }),
  };
};

const formatShortTime = (dateValue) => {
  if (!dateValue) return "--:--";
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "--:--";
  return date.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
};

const getInitials = (name = "") => {
  const parts = String(name).trim().split(" ").filter(Boolean);
  if (parts.length === 0) return "U";
  return parts.slice(0, 2).map((part) => part[0].toUpperCase()).join("");
};

// ─── normalizeRoute (outside component so fetchRoutes can use it) ─────────────
const normalizeRoute = (item, index) => ({
  id:               item?.route_ID || item?.id || `${index}-${item?.date || "route"}`,
  ownerId:          item?.user?.id || null,
  ownerPhoto:       item?.user?.profile_Photo || "",
  userName:
    item?.user?.individual?.full_Name ||
    item?.user?.business?.business_Name ||
    (item?.user?.email ? String(item.user.email).split("@")[0] : "Unknown user"),
  name:             item?.name || item?.route_Name || "Route",
  time:
    item?.date_type === "INTERVAL"
      ? `${formatDateOnly(item?.interval_start) || "-"} to ${formatDateOnly(item?.interval_end) || "-"}`
      : formatDateOnly(item?.date) || item?.createdAtLabel || formatCreatedAt(item?.createdAt),
  dateValue:         parseItemDateValue(item?.date || item?.interval_start || item?.createdAt),
  createdAtValue:    parseItemDateValue(item?.createdAt),
  shipmentDateValue: parseItemDateValue(item?.shipment_date || item?.shipmentDate),
  shippingDateValue: parseItemDateValue(item?.shipping_date || item?.shippingDate),
  intervalStartValue: parseItemDateValue(item?.interval_start),
  intervalEndValue: parseItemDateValue(item?.interval_end),
  price:             item?.priceLabel || (item?.price != null ? `${item.price} DA` : ""),
  priceRaw:          item?.price ?? null,
  postType:          item?.post_type || "ORIGIN_DESTINATION",
  origin:            item?.origin || "",
  destination:       item?.destination || "",
  region:            item?.region || "",
  capacity:          item?.vehicle?.capacity ?? null,
  vehicleName:       item?.vehicle?.vehicle_Name || "Unknown vehicle",
  vehiclePlate:      item?.vehicle?.plate_Number != null ? String(item.vehicle.plate_Number) : "-",
  vehicleColor:      item?.vehicle?.color || "No color",
  vehicleYear:       item?.vehicle?.year || "No year",
  status:            normalizeStatus(item?.status),
  description:       item?.more_Information || item?.description || "",
});

// ─── Initial State ────────────────────────────────────────────────────────────
const DEFAULT_FILTERS = {
  origins: [], destinations: [], waypoints: [],
  region: "", status: "",
  afterDate: "", beforeDate: "",
  vehicleTypes: [],
  capacityMin: "", capacityMax: "",
  sortBy: "created", sortDir: "desc",
};
const ROUTES_FILTERS_STORAGE_KEY = "routes.filters.v1";

const loadStoredFilters = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(ROUTES_FILTERS_STORAGE_KEY) || "null");
    if (!raw || typeof raw !== "object") return { ...DEFAULT_FILTERS };
    const merged = { ...DEFAULT_FILTERS, ...raw };
    const sortDir = merged.sortDir === "asc" ? "asc" : "desc";
    return { ...merged, sortDir };
  } catch {
    return { ...DEFAULT_FILTERS };
  }
};

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function RoutesScreen({ onNavigate, hasUnreadNotifications = false, userRole }) {
  const [activeTab,       setActiveTab]       = useState("ALL");
  const [activeNav,       setActiveNav]       = useState("routes");
  const [routes,          setRoutes]          = useState([]);
  const [isLoading,       setIsLoading]       = useState(true);
  const [error,           setError]           = useState("");
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [filters,         setFilters]         = useState(() => loadStoredFilters());
  const [showAllVehicles, setShowAllVehicles] = useState(false);

  const isAdmin = String(userRole || "").trim().toUpperCase() === "ADMIN";

  const [profile, setProfile] = useState({
    displayName: "User",
    email: "",
    role: "",
    type: "",
    photo: "",
  });

  const [stats, setStats] = useState({
    allShipments: 0,
    activeShipments: 0,
    allRoutes: 0,
    activeRoutes: 0,
    allVehicles: 0,
  });
  const [statsError, setStatsError] = useState("");
  const [alerts, setAlerts] = useState([]);
  const [alertsError, setAlertsError] = useState("");

  useEffect(() => { if (error) toastError(error); }, [error]);

  // ─── Single fetch function — mount (no args = all) + Apply Filters ──────────
  const fetchRoutes = useCallback(async (activeFilters = DEFAULT_FILTERS, backendSortBy = null) => {
    setIsLoading(true);
    setError("");
    try {
      const list = await getRoutes(activeFilters, backendSortBy);
      setRoutes(list.map(normalizeRoute));
    } catch {
      setError("Could not load routes right now.");
      setRoutes([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ─── On mount: fetch all ───────────────────────────────────────────────────
  useEffect(() => {
    fetchRoutes();
  }, [fetchRoutes]);

  useEffect(() => {
    let isMounted = true;
    const loadProfile = async () => {
      try {
        const data = await getMyProfile();
        if (!isMounted) return;
        setProfile({
          displayName: data?.displayName || data?.email || "User",
          email: data?.email || "",
          role: data?.role || "",
          type: data?.type || "",
          photo: data?.profile_Photo || "",
        });
      } catch {
        if (!isMounted) return;
      }
    };
    loadProfile();
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    let isMounted = true;
    const loadStats = async () => {
      setStatsError("");
      try {
        const data = await requestJson(
          `${API_URL}/dashboard/stats`,
          { method: "GET", headers: getAuthHeaders() },
          { fallbackMessage: "Failed to load dashboard stats", authAware: true }
        );
        if (!isMounted) return;
        setStats({
          allShipments: Number(data?.allShipments || 0),
          activeShipments: Number(data?.activeShipments || 0),
          allRoutes: Number(data?.allRoutes || 0),
          activeRoutes: Number(data?.activeRoutes || 0),
          allVehicles: Number(data?.allVehicles || 0),
        });
      } catch (err) {
        if (!isMounted) return;
        setStatsError(err?.message || "Failed to load dashboard stats.");
      }
    };
    loadStats();
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    let isMounted = true;
    const loadAlerts = async () => {
      setAlertsError("");
      try {
        const data = await getNotifications();
        if (!isMounted) return;
        const normalized = (Array.isArray(data) ? data : [])
          .sort((a, b) => new Date(b?.createdAt || 0) - new Date(a?.createdAt || 0))
          .slice(0, 3);
        setAlerts(normalized);
      } catch (err) {
        if (!isMounted) return;
        setAlertsError(err?.message || "Failed to load alerts.");
      }
    };
    loadAlerts();
    return () => { isMounted = false; };
  }, []);

  // ─── filteredRoutes: ONLY handles tab switching now ────────────────────────
  // All other filtering (cities, dates, vehicles, capacity) is done by backend.
  const filteredRoutes = useMemo(() => {
    if (activeTab === "all") return routes;
    return routes.filter((r) => r.status === activeTab);
  }, [routes, activeTab]);

  const upcomingRoutes = useMemo(() => {
    return [...routes]
      .filter((route) => route.dateValue)
      .sort((a, b) => (a.dateValue || 0) - (b.dateValue || 0))
      .slice(0, 3);
  }, [routes]);

  const fleetEfficiency = stats.allRoutes
    ? Math.round((stats.activeRoutes / stats.allRoutes) * 100)
    : null;

  const fuelOptimization = stats.allVehicles
    ? Math.round((stats.activeRoutes / stats.allVehicles) * 100)
    : null;

  const avgTransitHours = useMemo(() => {
    const durations = routes
      .map((route) => {
        if (!route.intervalStartValue || !route.intervalEndValue) return null;
        return (route.intervalEndValue - route.intervalStartValue) / 3600000;
      })
      .filter((value) => Number.isFinite(value) && value > 0);
    if (!durations.length) return null;
    const total = durations.reduce((sum, value) => sum + value, 0);
    return total / durations.length;
  }, [routes]);

  const alertVariant = (alert) => {
    const type = String(alert?.type || "").toLowerCase();
    if (type.includes("alert")) return "danger";
    if (type.includes("route")) return "warning";
    if (type.includes("shipment")) return "info";
    return "info";
  };

  const handleNav = (tab) => {
    setActiveNav(tab);
    if (tab === "home")      onNavigate("dashboard");
    if (tab === "shipments") onNavigate("shipments");
    if (tab === "profile")   onNavigate("profile");
  };

  const openFilterModal  = () => setShowFilterModal(true);
  const closeFilterModal = () => setShowFilterModal(false);

  const clearFilters = useCallback(() => {
    setFilters({ ...DEFAULT_FILTERS });
    fetchRoutes(DEFAULT_FILTERS); // re-fetch all immediately
  }, [fetchRoutes]);

  const hasActiveFilters =
    filters.origins.length > 0 || filters.destinations.length > 0 || filters.waypoints.length > 0 ||
    filters.region || filters.status || filters.afterDate || filters.beforeDate ||
    filters.vehicleTypes.length > 0 || filters.capacityMin !== "" || filters.capacityMax !== "";

  // ─── City chip helpers ─────────────────────────────────────────────────────
  const addCity = (field, city) => {
    setFilters((prev) => {
      if (prev[field].includes(city)) return prev;
      return { ...prev, [field]: [...prev[field], city] };
    });
  };
  const removeCity = (field, city) => {
    setFilters((prev) => ({ ...prev, [field]: prev[field].filter((c) => c !== city) }));
  };

  // ─── Vehicle type toggle ───────────────────────────────────────────────────
  const toggleVehicleType = (vehicleName) => {
    setFilters((prev) => {
      const exists = prev.vehicleTypes.includes(vehicleName);
      return { ...prev, vehicleTypes: exists ? prev.vehicleTypes.filter((v) => v !== vehicleName) : [...prev.vehicleTypes, vehicleName] };
    });
  };

  const statusOptions = [
    { value: "", label: "All" },
    { value: "SCHEDULED", label: "Scheduled" },
    { value: "IN_PROGRESS", label: "In Progress" },
  ];

  const quotaTotal = Math.max(stats.allShipments, 1);
  const quotaCompleted = Math.min(stats.activeShipments, quotaTotal);
  const quotaPercent = Math.min(100, Math.round((quotaCompleted / quotaTotal) * 100));

  const userInitials = getInitials(profile.displayName);
  const roleLabel = profile.role || profile.type || "User";

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="sh-screen">
      <div className="sh-desktop-shell">
        <aside className="sh-desktop-sidebar">
          <div className="sh-side-profile">
            <div className="sh-side-avatar">{userInitials}</div>
            <div className="sh-side-name">{profile.displayName}</div>
            <div className="sh-side-email">{profile.email}</div>
          </div>
          <nav className="sh-side-nav">
            <button className={`sh-side-link ${activeNav === "home" ? "active" : ""}`} onClick={() => handleNav("home")} type="button">
              Dashboard
            </button>
            <button className={`sh-side-link ${activeNav === "shipments" ? "active" : ""}`} onClick={() => handleNav("shipments")} type="button">
              Shipments
            </button>
            <button className={`sh-side-link ${activeNav === "routes" ? "active" : ""}`} onClick={() => handleNav("routes")} type="button">
              Routes
            </button>
            <button className="sh-side-link" type="button" onClick={() => onNavigate?.("vehicles")}>Vehicles</button>
            <button className="sh-side-link" type="button" onClick={() => onNavigate?.("chat")}>Chat</button>
            <button className="sh-side-link" type="button" onClick={() => onNavigate?.("toolbox")}>Toolbox</button>
            <button className="sh-side-link" type="button" onClick={() => onNavigate?.("subscription")}>Subscription</button>
            <button className="sh-side-link" type="button" onClick={() => onNavigate?.("settings")}>Settings</button>
          </nav>
          <div className="sh-side-support">
            <div>
              <p className="sh-side-support-title">Need help?</p>
              <p className="sh-side-support-sub">Support 24/7</p>
            </div>
            <button className="sh-side-support-btn" type="button">Contact</button>
          </div>
        </aside>

        <div className="sh-desktop-main">
          <div className="sh-container">
            {/* Header */}
            <div className="sh-header">
              <div className="sh-logo-row">
                <div className="sh-logo-box">
                  <img src={logoSvg} alt="Wesselli logo" className="sh-logo-mark" />
                </div>
                <span className="sh-brand">WESSELLI</span>
              </div>

              <div className="sh-desktop-topnav">
                <button type="button" className="sh-desktop-toplink active" onClick={() => onNavigate?.("dashboard")}>Main Page</button>
                <button type="button" className="sh-desktop-toplink">Terms of Service</button>
                <button type="button" className="sh-desktop-toplink">Security</button>
                <button type="button" className="sh-desktop-toplink">Contact</button>
              </div>

              <div className="sh-header-icons">
                <button className="sh-icon-btn sh-bell" type="button" aria-label="Notifications" onClick={() => onNavigate("notifications")}>
                  <BellIcon />
                  {hasUnreadNotifications && <span className="sh-notif-dot" />}
                </button>
                <ThemeToggle />
              </div>

              <div className="sh-desktop-user">
                <div className="sh-desktop-user-avatar">
                  {profile.photo ? (
                    <img
                      src={resolveMediaUrl(profile.photo)}
                      alt={profile.displayName}
                      style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }}
                    />
                  ) : (
                    userInitials
                  )}
                </div>
                <div className="sh-desktop-user-info">
                  <span className="sh-desktop-user-name">{profile.displayName}</span>
                  <span className="sh-desktop-user-role">{roleLabel}</span>
                </div>
              </div>
            </div>

            <div className="sh-body">
              <div className="sh-desktop-metrics">
                <div className="sh-metric-card">
                  <div className="sh-metric-icon">🚚</div>
                  <div>
                    <p className="sh-metric-label">Active Routes</p>
                    <p className="sh-metric-value">{stats.activeRoutes}</p>
                  </div>
                </div>
                <div className="sh-metric-card">
                  <div className="sh-metric-icon">📈</div>
                  <div>
                    <p className="sh-metric-label">Fleet Efficiency</p>
                    <p className="sh-metric-value">{fleetEfficiency != null ? `${fleetEfficiency}%` : "--"}</p>
                  </div>
                </div>
                <div className="sh-metric-card">
                  <div className="sh-metric-icon">⏱️</div>
                  <div>
                    <p className="sh-metric-label">Avg Transit Time</p>
                    <p className="sh-metric-value">{avgTransitHours != null ? `${avgTransitHours.toFixed(1)}h` : "--"}</p>
                  </div>
                </div>
                <div className="sh-metric-card">
                  <div className="sh-metric-icon">⛽</div>
                  <div>
                    <p className="sh-metric-label">Fuel Optimization</p>
                    <p className="sh-metric-value">{fuelOptimization != null ? `${fuelOptimization}%` : "--"}</p>
                  </div>
                </div>
              </div>

              <div className="sh-desktop-table">
                <div className="sh-desktop-table-head">
                  <div>
                    <h2 className="sh-desktop-table-title">Route Operations</h2>
                    <p className="sh-desktop-table-sub">Priority: All · Status: All</p>
                    {statsError && <p className="sh-desktop-table-sub">{statsError}</p>}
                  </div>
                  <div className="sh-desktop-table-actions">
                    <button className="sh-desktop-btn sh-desktop-btn-primary" type="button" onClick={() => onNavigate("createRoute")}>+ New Route</button>
                    <button className="sh-desktop-btn" type="button" onClick={openFilterModal}>Advanced Filters</button>
                    <button className="sh-desktop-btn" type="button">Export</button>
                  </div>
                </div>

                <div className="sh-desktop-table-card">
                  <div className="sh-desktop-table-row sh-desktop-table-row--head">
                    <span>Route ID</span>
                    <span>Priority</span>
                    <span>Assigned Driver</span>
                    <span>Vehicle</span>
                    <span>Hub Sequence</span>
                    <span>Cargo</span>
                    <span>Status</span>
                  </div>

                  {isLoading ? (
                    <div className="sh-desktop-empty">Loading routes...</div>
                  ) : error ? (
                    <div className="sh-desktop-empty">{error}</div>
                  ) : filteredRoutes.length === 0 ? (
                    <div className="sh-desktop-empty">Nothing to explore right now.</div>
                  ) : (
                    filteredRoutes.map((route, index) => {
                      const priority = ["High", "Med", "Low"][index % 3];
                      return (
                        <div key={route.id} className="sh-desktop-table-row">
                          <span className="sh-desktop-route-id">{route.id}</span>
                          <span className={`sh-priority-tag sh-priority-${priority.toLowerCase()}`}>{priority}</span>
                          <span className="sh-desktop-driver">
                            <span className="sh-desktop-driver-avatar">
                              {route.ownerPhoto ? (
                                <img src={resolveMediaUrl(route.ownerPhoto)} alt={route.userName} />
                              ) : (
                                route.userName?.charAt(0) || "U"
                              )}
                            </span>
                            {route.userName}
                          </span>
                          <span>{route.vehiclePlate}</span>
                          <span className="sh-desktop-hub">{route.origin} → {route.destination}</span>
                          <span>{route.capacity != null ? `${route.capacity} kg` : "N/A"}</span>
                          <span className={`sh-desktop-status sh-desktop-status-${toStatusKey(route.status)}`}>
                            {route.status}
                          </span>
                        </div>
                      );
                    })
                  )}

                  <div className="sh-desktop-table-footer">
                    Showing 1–{Math.min(filteredRoutes.length, 15)} of {filteredRoutes.length} active routes
                  </div>
                </div>
              </div>

              {/* Tabs */}
              <div className="sh-tabs">
                {[
                  { value: "all", label: "All Routes" },
                  { value: "Active", label: "Active" },
                  { value: "Suspended", label: "Suspended" },
                ].map((tab) => (
                  <button
                    key={tab.value}
                    className={`sh-tab ${activeTab === tab.value ? "sh-tab--active" : ""}`}
                    onClick={() => setActiveTab(tab.value)}
                    type="button"
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* CTA Card */}
              <div className="sh-cta-card" style={{ padding: 0, overflow: "hidden" }}>
                <div style={{ height: "120px", backgroundImage: "url('/Routes.svg')", backgroundSize: "cover", backgroundPosition: "center 85%", borderBottom: "1px solid rgba(34,197,94,0.25)" }} />
                <div style={{ padding: "16px 18px 18px" }}>
                  <h3 className="sh-cta-title">Have a route to plan?</h3>
                  <p className="sh-cta-sub">Create a new route and optimize your logistics.</p>
                  <button className="sh-cta-btn" type="button" onClick={() => onNavigate("createRoute")}>
                    Create Route
                  </button>
                </div>
              </div>

              {/* Section row */}
              <div className="sh-section-row">
                <h2 className="sh-section-title">Explore Available Truckers</h2>
                <div className="sh-inline-controls">
                  <select
                    className="sh-sort-select"
                    value={filters.sortBy}
                    onChange={(e) => setFilters((prev) => ({ ...prev, sortBy: e.target.value }))}
                    aria-label="Sort by"
                  >
                    {SORT_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                  <button
                    className="sh-sort-dir-btn"
                    type="button"
                    onClick={() => setFilters((prev) => ({ ...prev, sortDir: prev.sortDir === "asc" ? "desc" : "asc" }))}
                  >
                    {filters.sortDir === "asc" ? (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                        <path d="M12 4v16M4 12l8-8 8 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                      </svg>
                    ) : (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                        <path d="M12 20V4M4 12l8 8 8-8" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                      </svg>
                    )}
                  </button>
                  <button className="sh-filter-btn" type="button" onClick={openFilterModal}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <path d="M4 6h16M7 12h10M10 18h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                    Filter
                    {hasActiveFilters && <span className="routes-filter-active-dot" />}
                  </button>
                </div>
              </div>

              {/* Route list */}
              {isLoading ? (
                <div className="sh-empty-state">Loading routes...</div>
              ) : error ? (
                <div className="sh-empty-state">{error}</div>
              ) : filteredRoutes.length === 0 ? (
                <div className="sh-empty-state">Nothing to explore right now.</div>
              ) : (
                filteredRoutes.map((route) => (
                  <div key={route.id} className="sh-card">
                    <div className="sh-card-top">
                      <button
                        className="sh-avatar"
                        type="button"
                        onClick={() => route.ownerId && onNavigate("publicProfile", { userId: route.ownerId, from: "routes" })}
                      >
                        {route.ownerPhoto ? (
                          <img src={resolveMediaUrl(route.ownerPhoto)} alt={route.userName} style={{ width: 38, height: 38, borderRadius: "50%", objectFit: "cover" }} />
                        ) : (
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                            <circle cx="12" cy="8" r="4" stroke="#9ca3af" strokeWidth="2" />
                            <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" />
                          </svg>
                        )}
                      </button>
                      <div className="sh-card-info">
                        <div className="sh-card-name-row">
                          <button
                            type="button"
                            className="sh-card-name"
                            style={{ background: "none", border: "none", padding: 0, textAlign: "left", cursor: route.ownerId ? "pointer" : "default" }}
                            onClick={() => route.ownerId && onNavigate("publicProfile", { userId: route.ownerId, from: "routes" })}
                          >
                            {route.userName}
                          </button>
                          <span className="sh-tag sh-tag--vehicle sh-tag--vehicle-inline">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                              <path d="M1 3h15v13H1zM16 8h4l3 3v5h-7V8z" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                              <circle cx="5.5" cy="18.5" r="2.5" stroke="#0f172a" strokeWidth="2" />
                              <circle cx="18.5" cy="18.5" r="2.5" stroke="#0f172a" strokeWidth="2" />
                            </svg>
                            <span className="sh-vehicle-tag-text">
                              <span className="sh-vehicle-tag-name">{route.vehicleName}</span>
                              <span className="sh-vehicle-tag-meta">{route.vehicleColor} • {route.vehicleYear}</span>
                            </span>
                          </span>
                        </div>
                        <span className="sh-card-time">{route.time}</span>
                      </div>
                      {route.price && <span className="sh-card-price">{route.price}</span>}
                    </div>

                    <p className="sh-card-description">{route.description || "No description provided."}</p>

                    <div className="sh-card-route">
                      {route.postType === "REGION" ? (
                        <div className="sh-route-row">
                          <span className="sh-route-dot sh-route-dot--green" />
                          <div>
                            <span className="sh-route-label">REGION</span>
                            <span className="sh-route-val">{route.region}</span>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="sh-route-row">
                            <span className="sh-route-dot sh-route-dot--green" />
                            <div>
                              <span className="sh-route-label">ORIGIN</span>
                              <span className="sh-route-val">{route.origin}</span>
                            </div>
                          </div>
                          <div className="sh-route-row">
                            <span className="sh-route-dot sh-route-dot--gray" />
                            <div>
                              <span className="sh-route-label">DESTINATION</span>
                              <span className="sh-route-val">{route.destination}</span>
                            </div>
                          </div>
                        </>
                      )}
                    </div>

                    <div className="sh-card-footer">
                      <div className="sh-card-tags">
                        <span className="sh-tag">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                            <path d="M12 2a4 4 0 0 1 4 4H8a4 4 0 0 1 4-4zM6 6h12l1 14H5L6 6z" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                          Maximum capacity: {route.capacity != null ? `${route.capacity} kg` : "N/A"}
                        </span>
                        <span className={`sh-tag sh-status-tag sh-status-tag--${toStatusKey(route.status)}`}>
                          {route.status}
                        </span>
                      </div>
                      {route.ownerId && (
                        <button className="sh-details-btn" type="button" onClick={() => onNavigate("publicProfile", { userId: route.ownerId, from: "routes" })}>
                          Profile
                        </button>
                      )}
                      <button className="sh-details-btn" type="button" onClick={() => onNavigate("routeDetails", { routeId: route.id, from: "routes" })}>
                        Details
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* FAB */}
            <button className="sh-fab" type="button" onClick={() => onNavigate("createRoute")}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M12 5v14M5 12h14" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </button>

            {/* Bottom nav */}
            <div className="sh-bottom-nav">
              <button className={`sh-nav-item ${activeNav === "home" ? "sh-nav-item--active" : ""}`} onClick={() => handleNav("home")}>
                <HomeIcon active={activeNav === "home"} /><span>HOME</span>
              </button>
              <button className={`sh-nav-item ${activeNav === "shipments" ? "sh-nav-item--active" : ""}`} onClick={() => handleNav("shipments")}>
                <TruckIcon active={activeNav === "shipments"} /><span>SHIPMENTS</span>
              </button>
              <button className={`sh-nav-item ${activeNav === "routes" ? "sh-nav-item--active" : ""}`} onClick={() => handleNav("routes")}>
                <RouteIcon active={activeNav === "routes"} /><span>ROUTES</span>
              </button>
              <button className={`sh-nav-item ${activeNav === "profile" ? "sh-nav-item--active" : ""}`} onClick={() => handleNav("profile")}>
                <ProfileIcon active={activeNav === "profile"} /><span>PROFILE</span>
              </button>
            </div>
          </div>
        </div>

        <aside className="sh-desktop-right">
          <div className="sh-right-card">
            <div className="sh-right-card-head">
              <h3>Live Alerts</h3>
              <span className="sh-alert-pill">{alerts.length} Alerts</span>
            </div>
            {alertsError ? (
              <div className="sh-alert-item sh-alert-item-info">
                <div>
                  <p className="sh-alert-title">Unable to load alerts</p>
                  <p className="sh-alert-sub">{alertsError}</p>
                </div>
                <span className="sh-alert-time">Now</span>
              </div>
            ) : alerts.length === 0 ? (
              <div className="sh-alert-item sh-alert-item-info">
                <div>
                  <p className="sh-alert-title">No alerts yet</p>
                  <p className="sh-alert-sub">You are all caught up.</p>
                </div>
                <span className="sh-alert-time">Now</span>
              </div>
            ) : (
              alerts.map((alert) => (
                <div key={alert?.notif_ID || alert?.id} className={`sh-alert-item sh-alert-item-${alertVariant(alert)}`}>
                  <div>
                    <p className="sh-alert-title">{alert?.title || "Alert"}</p>
                    <p className="sh-alert-sub">{alert?.message || "No details provided."}</p>
                  </div>
                  <span className="sh-alert-time">{formatTimeAgo(alert?.createdAt)}</span>
                </div>
              ))
            )}
            <button className="sh-right-card-btn" type="button" onClick={() => onNavigate?.("notifications")}>
              View All System Alerts
            </button>
          </div>

          <div className="sh-right-card">
            <div className="sh-right-card-head">
              <h3>Hub Appointments</h3>
              <button className="sh-right-link" type="button">Schedule</button>
            </div>
            {upcomingRoutes.length === 0 ? (
              <div className="sh-appointment-note">No upcoming appointments.</div>
            ) : (
              upcomingRoutes.map((route) => {
                const { month, day } = formatShortMonth(route.dateValue);
                return (
                  <div className="sh-appointment-item" key={`appointment-${route.id}`}>
                    <div className="sh-appointment-date">
                      <span>{month}</span>
                      <strong>{day}</strong>
                    </div>
                    <div>
                      <p className="sh-appointment-title">{route.origin || "Unknown hub"}</p>
                      <p className="sh-appointment-sub">{route.destination || "No destination"}</p>
                    </div>
                    <span className="sh-appointment-time">{formatShortTime(route.dateValue)}</span>
                  </div>
                );
              })
            )}
          </div>

          <div className="sh-right-card sh-quota-card">
            <div className="sh-right-card-head">
              <h3>Daily Quota</h3>
              <span className="sh-quota-count">{quotaCompleted}/{quotaTotal}</span>
            </div>
            <p className="sh-quota-sub">Active Shipments</p>
            <div className="sh-quota-bar">
              <span style={{ width: `${quotaPercent}%` }} />
            </div>
            <p className="sh-quota-foot">Updated from dashboard stats</p>
          </div>
        </aside>
      </div>

      {/* ── Filter Modal ──────────────────────────────────────────────────────── */}
      {showFilterModal && (
        <div className="routes-filter-overlay" onClick={closeFilterModal}>
          <div className="routes-filter-modal" onClick={(e) => e.stopPropagation()}>
            <div className="routes-filter-header">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{ color: "var(--app-green)", flexShrink: 0 }}>
                <path d="M4 6h16M7 12h10M10 18h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <h3 className="routes-filter-title">Filter Routes</h3>
              <button className="routes-filter-close" onClick={closeFilterModal}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </button>
            </div>

            <div className="routes-filter-body">
              {/* Status */}
              <div className="routes-filter-group">
                <label className="routes-filter-label">Status</label>
                <div className="routes-status-options">
                  {statusOptions.map((option) => (
                    <button
                      key={option.value}
                      className={`routes-status-btn ${filters.status === option.value ? "active" : ""}`}
                      onClick={() => setFilters((prev) => ({ ...prev, status: option.value }))}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Origin Cities */}
              <div className="routes-filter-group">
                <label className="routes-filter-label">Origin Cities</label>
                <CityAutocomplete onSelect={(city) => addCity("origins", city)} placeholder="Search and add a city..." excludes={filters.origins} />
                {filters.origins.length > 0 && (
                  <div className="routes-chips-row">
                    {filters.origins.map((city) => (
                      <span key={city} className="routes-chip routes-chip--origin">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="2"/><path d="M12 2C8.13 2 5.13 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" stroke="currentColor" strokeWidth="2"/></svg>
                        {city}
                        <button className="routes-chip-remove" onClick={() => removeCity("origins", city)}>
                          <svg width="9" height="9" viewBox="0 0 24 24" fill="none"><path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg>
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Destination Cities */}
              <div className="routes-filter-group">
                <label className="routes-filter-label">Destination Cities</label>
                <CityAutocomplete onSelect={(city) => addCity("destinations", city)} placeholder="Search and add a city..." excludes={filters.destinations} />
                {filters.destinations.length > 0 && (
                  <div className="routes-chips-row">
                    {filters.destinations.map((city) => (
                      <span key={city} className="routes-chip routes-chip--dest">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="2"/><path d="M12 2C8.13 2 5.13 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" stroke="currentColor" strokeWidth="2"/></svg>
                        {city}
                        <button className="routes-chip-remove" onClick={() => removeCity("destinations", city)}>
                          <svg width="9" height="9" viewBox="0 0 24 24" fill="none"><path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg>
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Waypoints */}
              <div className="routes-filter-group">
                <label className="routes-filter-label">Waypoints / Stops</label>
                <CityAutocomplete onSelect={(city) => addCity("waypoints", city)} placeholder="Search and add a city..." excludes={filters.waypoints} />
                {filters.waypoints.length > 0 && (
                  <div className="routes-chips-row">
                    {filters.waypoints.map((city) => (
                      <span key={city} className="routes-chip routes-chip--waypoint">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="2"/><path d="M12 2C8.13 2 5.13 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" stroke="currentColor" strokeWidth="2"/></svg>
                        {city}
                        <button className="routes-chip-remove" onClick={() => removeCity("waypoints", city)}>
                          <svg width="9" height="9" viewBox="0 0 24 24" fill="none"><path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg>
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Date Range */}
              <div className="routes-filter-group">
                <label className="routes-filter-label">Date Range</label>
                <div className="routes-date-range">
                  <div className="routes-date-field">
                    <span className="routes-date-field-label">After</span>
                    <input type="date" className="routes-filter-input" value={filters.afterDate}
                      onChange={(e) => setFilters((prev) => ({ ...prev, afterDate: e.target.value }))} />
                  </div>
                  <div className="routes-date-field">
                    <span className="routes-date-field-label">Before</span>
                    <input type="date" className="routes-filter-input" value={filters.beforeDate}
                      onChange={(e) => setFilters((prev) => ({ ...prev, beforeDate: e.target.value }))} />
                  </div>
                </div>
              </div>

              {/* Capacity */}
              <div className="routes-filter-group">
                <label className="routes-filter-label">Available Capacity (tonnes)</label>
                <div className="routes-capacity-row">
                  <div className="routes-capacity-box">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" style={{ color: "var(--app-green)", flexShrink: 0 }}>
                      <path d="M12 2a4 4 0 0 1 4 4H8a4 4 0 0 1 4-4zM6 6h12l1 14H5L6 6z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <input type="number" min="0" step="0.5" className="routes-capacity-input" placeholder="Min"
                      value={filters.capacityMin} onChange={(e) => setFilters((prev) => ({ ...prev, capacityMin: e.target.value }))} />
                  </div>
                  <span className="routes-capacity-sep">–</span>
                  <div className="routes-capacity-box">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" style={{ color: "var(--app-green)", flexShrink: 0 }}>
                      <path d="M12 2a4 4 0 0 1 4 4H8a4 4 0 0 1 4-4zM6 6h12l1 14H5L6 6z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <input type="number" min="0" step="0.5" className="routes-capacity-input" placeholder="Max"
                      value={filters.capacityMax} onChange={(e) => setFilters((prev) => ({ ...prev, capacityMax: e.target.value }))} />
                  </div>
                </div>
              </div>

              {/* Vehicle Types */}
              <div className="routes-filter-group">
                <label className="routes-filter-label">
                  Category
                  {filters.vehicleTypes.length > 0 && (
                    <span className="routes-filter-count">{filters.vehicleTypes.length} selected</span>
                  )}
                </label>
                <div className="routes-vehicle-grid">
                  {(showAllVehicles ? VEHICLE_TYPES : VEHICLE_TYPES.slice(0, 5)).map((v) => {
                    const isSelected = filters.vehicleTypes.includes(v.vehicle);
                    return (
                      <button
                        key={v.vehicle}
                        className={`routes-vehicle-chip ${isSelected ? "active" : ""}`}
                        onClick={() => toggleVehicleType(v.vehicle)}
                      >
                        <span className="routes-vehicle-chip-icon">{v.icon}</span>
                        <span className="routes-vehicle-chip-label">{v.vehicleFr}</span>
                      </button>
                    );
                  })}
                  {!showAllVehicles && VEHICLE_TYPES.length > 5 && (
                    <button
                      className="routes-vehicle-chip"
                      onClick={() => setShowAllVehicles(true)}
                    >
                      <span className="routes-vehicle-chip-icon">➕</span>
                      <span className="routes-vehicle-chip-label">See All</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="routes-filter-footer">
              <button className="routes-filter-clear" onClick={clearFilters}>Clear All</button>
              <button
                className="routes-filter-apply"
                onClick={() => {
                  closeFilterModal();
                  fetchRoutes(filters);
                }}
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}