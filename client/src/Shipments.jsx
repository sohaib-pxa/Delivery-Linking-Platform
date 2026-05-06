import React, { useMemo, useState, useRef, useCallback, useEffect } from "react";
import {
  Bell, Home, Truck, Navigation, User, Plus, SlidersHorizontal,
  MapPin, X, ChevronUp, ChevronDown, Tag, Weight, Package,
  CheckCircle2, Clock, Search, ArrowUpDown,
  DollarSign, CalendarDays, Layers, Milestone,
} from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import logoSvg from "./photo/Logo.svg";
import "./Shipments.css";
import { getShipments } from "./services/shipmentService";
import { toastError } from "./services/toastService";
import { resolveMediaUrl } from "./utils/media";
import { formatTons } from "./utils/weight";
import { ALGERIAN_CITIES as algerianCities } from "./constants/algerianCities";

// ─── Logistics Mapping ────────────────────────────────────────────────────────
const CARGO_TYPES = [
  { product: "Small Parcels",           vehicle: "Small Van",          vehicleFr: "Camionnette",       icon: "📦" },
  { product: "Furniture",               vehicle: "Fourgon",            vehicleFr: "Fourgon",           icon: "🛋️" },
  { product: "Electronics / Fragile",  vehicle: "Closed Box Van",     vehicleFr: "Fourgon Fermé",     icon: "📺" },
  { product: "Perishables / Food",     vehicle: "Refrigerated Truck",  vehicleFr: "Frigo",             icon: "🧊" },
  { product: "Agricultural Products",  vehicle: "Open-Slat Truck",    vehicleFr: "Maraîcher",         icon: "🌾" },
  { product: "Construction Materials", vehicle: "Dropside Truck",     vehicleFr: "Camion à ridelles", icon: "🏗️" },
  { product: "Industrial / Bulk",      vehicle: "Semi-trailer",       vehicleFr: "Semi-remorque",     icon: "🏭" },
  { product: "Liquids & Chemicals",    vehicle: "Tanker",             vehicleFr: "Citerne",           icon: "🛢️" },
  { product: "Livestock",              vehicle: "Livestock Carrier",  vehicleFr: "Camion à Bétail",   icon: "🐄" },
  { product: "Towing & Recovery",      vehicle: "Tow Truck",          vehicleFr: "Dépanneuse",        icon: "🔧" },
];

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

const SORT_FIELDS = [
  { value: "price",        label: "Price",        Icon: DollarSign },
  { value: "createdAt",    label: "Date Created", Icon: CalendarDays },
  { value: "shippingDate", label: "Ship Date",    Icon: CalendarDays },
  { value: "quantity",     label: "Quantity",     Icon: Layers },
  { value: "size",         label: "Size",         Icon: Package },
];

const MAX_PRICE_LIMIT = 500000;
const MAX_QUANTITY_LIMIT = 500;
const MAX_WEIGHT_LIMIT = 30;
const MAX_SIZE_LIMIT = 120;

const clampNumber = (value, min, max) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return null;
  return Math.min(max, Math.max(min, parsed));
};

const normalizeRange = (minVal, maxVal, minLimit, maxLimit) => {
  const minClean = clampNumber(minVal, minLimit, maxLimit) ?? minLimit;
  const maxClean = clampNumber(maxVal, minLimit, maxLimit) ?? maxLimit;
  if (minClean <= maxClean) return [minClean, maxClean];
  return [maxClean, minClean];
};

// ─── Parsers ──────────────────────────────────────────────────────────────────
const parsePriceValue = (value) => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value !== "string") return null;
  const match = value.replace(/,/g, ".").match(/\d+(?:\.\d+)?/);
  if (!match) return null;
  const parsed = Number(match[0]);
  return Number.isFinite(parsed) ? parsed : null;
};

const parseDateInput = (value) => {
  const raw = String(value || "").trim();
  if (!raw) return null;
  const isoMatch = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (isoMatch) {
    const y = Number(isoMatch[1]), m = Number(isoMatch[2]), d = Number(isoMatch[3]);
    const date = new Date(y, m - 1, d);
    if (date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d) return date;
    return null;
  }
  const dmyMatch = raw.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/);
  if (!dmyMatch) return null;
  const d = Number(dmyMatch[1]), m = Number(dmyMatch[2]), y = Number(dmyMatch[3]);
  const date = new Date(y, m - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null;
  return date;
};

const parseItemDateValue = (value) => {
  if (!value) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value.getTime();
  if (typeof value === "string") { const p = parseDateInput(value); if (p) return p.getTime(); }
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.getTime();
};

const formatDateOnly = (value) => {
  if (!value) return "";
  const text = String(value);
  const [datePart] = text.split("T");
  return datePart || text;
};

const normalizeShipmentStatus = (value) => {
  const raw = String(value || "").toLowerCase().trim();
  if (!raw) return "PENDING";
  if (raw.includes("pending")) return "PENDING";
  if (raw.includes("match")) return "MATCHED";
  if (raw.includes("pick")) return "PICKED_UP";
  if (raw.includes("transit") || raw.includes("progress")) return "IN_TRANSIT";
  if (raw.includes("deliver") || raw.includes("complete") || raw.includes("done")) return "DELIVERED";
  if (raw.includes("cancel")) return "CANCELLED";
  return String(value || "").trim().toUpperCase().replace(/\s+/g, "_");
};

const formatShipmentStatus = (value) => {
  switch (value) {
    case "PENDING": return "Pending";
    case "MATCHED": return "Matched";
    case "PICKED_UP": return "Picked Up";
    case "IN_TRANSIT": return "In Transit";
    case "DELIVERED": return "Delivered";
    case "CANCELLED": return "Cancelled";
    default: return String(value || "").replace(/_/g, " ").trim();
  }
};

const toStatusKey = (value) => String(value || "").toLowerCase().replace(/[^a-z0-9]+/g, "-");

const STATUS_BORDER_COLORS = {
  pending: "#f59e0b",
  matched: "#0e7490",
  picked_up: "#92400e",
  "in-transit": "#1d4ed8",
  in_transit: "#1d4ed8",
  delivered: "var(--app-green)",
  cancelled: "#ef4444",
  failed: "#ef4444",
};
const getStatusBorderColor = (status) => STATUS_BORDER_COLORS[toStatusKey(status)] || "var(--app-green)";

const formatCreatedAt = (createdAt) => {
  if (!createdAt) return "Recently";
  try {
    const date = new Date(createdAt);
    const diffDays = Math.floor((Date.now() - date) / 86400000);
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays}d ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
    return date.toLocaleDateString();
  } catch { return "Recently"; }
};

// ─── normalizeShipment (moved out of useEffect so fetchShipments can use it) ──
const normalizeShipment = (item, index, fallbackName) => {
  const routeParts = String(item?.route || item?.routeName || "").split(/->|→|-/).map((p) => p.trim());
  return {
    id:                 item?.shipment_ID || item?.id || item?._id || `${index}`,
    ownerId:            item?.user?.id || null,
    ownerPhoto:         item?.user?.profile_Photo || "",
    name:               item?.user?.individual?.full_Name || item?.user?.business?.business_Name || fallbackName,
    time:               item?.createdAtLabel || formatCreatedAt(item?.createdAt),
    createdAtValue:     parseItemDateValue(item?.createdAt),
    price:              item?.priceLabel || (item?.price != null ? `${item.price} DA` : "Price not specified"),
    priceValue:         parsePriceValue(item?.price ?? item?.priceLabel),
    origin:             item?.origin || item?.pickupAddress || routeParts[0] || "Origin not specified",
    destination:        item?.destination || item?.dropoffAddress || routeParts[1] || "Destination not specified",
    waypoints:          Array.isArray(item?.waypoints) ? item.waypoints : [],
    productType:        item?.productType || item?.category || item?.cargoType || "",
    vehicleType:        item?.vehicleType || "",
    weight:             (() => {
      const weightRaw = parsePriceValue(item?.weight ?? item?.weightLabel);
      if (weightRaw == null) return "";
      const labelText = String(item?.weightLabel || "");
      const labelUnit = /\b(t|ton|tons)\b/i.test(labelText) ? "t" : item?.weightUnit;
      return formatTons(weightRaw, { sourceUnit: labelUnit });
    })(),
    weightValue:        parsePriceValue(item?.weight),
    quantity:           item?.quantity != null ? Number(item.quantity) : null,
    size:               item?.size     != null ? Number(item.size)     : null,
    date:               formatDateOnly(item?.date || item?.pickupDate || ""),
    dateValue:          parseItemDateValue(item?.date || item?.pickupDate),
    status:             normalizeShipmentStatus(item?.status),
    specialInformation: item?.special_Information || "",
  };
};

// ─── Initial State ────────────────────────────────────────────────────────────
const INITIAL_FILTERS = {
  origins: [], destinations: [],
  productTypes: [], vehicleTypes: [],
  status: "",
  priceMin: 0, priceMax: MAX_PRICE_LIMIT,
  minQuantity: 0, maxQuantity: MAX_QUANTITY_LIMIT,
  minWeight: 0, maxWeight: MAX_WEIGHT_LIMIT,
  minSize: 0, maxSize: MAX_SIZE_LIMIT,
  afterDate: "", beforeDate: "",
};
const INITIAL_SORT = { field: "createdAt", dir: "desc" };
const FILTERS_STORAGE_KEY = "shipments.filters.v1";
const SORT_STORAGE_KEY = "shipments.sort.v1";

const loadStoredFilters = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(FILTERS_STORAGE_KEY) || "null");
    if (!raw || typeof raw !== "object") return INITIAL_FILTERS;
    const merged = { ...INITIAL_FILTERS, ...raw };
    const [minQuantity, maxQuantity] = normalizeRange(merged.minQuantity, merged.maxQuantity, 0, MAX_QUANTITY_LIMIT);
    const [minWeight, maxWeight] = normalizeRange(merged.minWeight, merged.maxWeight, 0, MAX_WEIGHT_LIMIT);
    const [minSize, maxSize] = normalizeRange(merged.minSize, merged.maxSize, 0, MAX_SIZE_LIMIT);
    const [priceMin, priceMax] = normalizeRange(merged.priceMin, merged.priceMax, 0, MAX_PRICE_LIMIT);
    return {
      ...merged,
      minQuantity,
      maxQuantity,
      minWeight,
      maxWeight,
      minSize,
      maxSize,
      priceMin,
      priceMax,
    };
  } catch {
    return INITIAL_FILTERS;
  }
};

const loadStoredSort = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(SORT_STORAGE_KEY) || "null");
    if (!raw || typeof raw !== "object") return INITIAL_SORT;
    const field = String(raw.field || INITIAL_SORT.field);
    const dir = raw.dir === "asc" ? "asc" : "desc";
    return { field, dir };
  } catch {
    return INITIAL_SORT;
  }
};

// ─── Beautiful Dual Range Slider ──────────────────────────────────────────────
const DualRangeSlider = ({
  min,
  max,
  step = 1,
  minGap = step,
  valueMin,
  valueMax,
  onChange,
  formatThumb = (v) => String(v),
  formatBubble = (v) => String(v),
  minLabel,
  maxLabel,
  BubbleIcon,
  showInputs = false,
  inputStep = step,
  bubbleSuffix = "",
}) => {
  const pct      = (v) => ((v - min) / (max - min)) * 100;
  const leftPct  = pct(valueMin);
  const rightPct = pct(valueMax);

  const handleMin = (e) => {
    const val = Math.min(Number(e.target.value), valueMax - minGap);
    onChange(Math.max(min, val), valueMax);
  };
  const handleMax = (e) => {
    const val = Math.max(Number(e.target.value), valueMin + minGap);
    onChange(valueMin, Math.min(max, val));
  };

  const handleMinInput = (e) => {
    const next = clampNumber(e.target.value, min, max);
    if (next == null) return;
    const clamped = Math.min(next, valueMax - minGap);
    onChange(clamped, valueMax);
  };

  const handleMaxInput = (e) => {
    const next = clampNumber(e.target.value, min, max);
    if (next == null) return;
    const clamped = Math.max(next, valueMin + minGap);
    onChange(valueMin, clamped);
  };

  const leftLabel  = minLabel ?? String(min);
  const rightLabel = maxLabel ?? String(max);

  return (
    <div className="sh-price-slider">
      <div className="sh-price-bubbles">
        <div className="sh-price-bubble">
          {BubbleIcon ? <BubbleIcon size={10} /> : null}
          {showInputs ? (
            <>
              <input
                type="number"
                min={min}
                max={max}
                step={inputStep}
                className="sh-price-bubble-input"
                value={valueMin}
                onChange={handleMinInput}
              />
              {bubbleSuffix && <span className="sh-price-bubble-suffix">{bubbleSuffix}</span>}
            </>
          ) : (
            <span>{formatBubble(valueMin)}</span>
          )}
        </div>
        <ArrowUpDown size={14} className="sh-price-arrow-icon" />
        <div className="sh-price-bubble sh-price-bubble--max">
          {BubbleIcon ? <BubbleIcon size={10} /> : null}
          {showInputs ? (
            <>
              <input
                type="number"
                min={min}
                max={max}
                step={inputStep}
                className="sh-price-bubble-input"
                value={valueMax}
                onChange={handleMaxInput}
              />
              {bubbleSuffix && <span className="sh-price-bubble-suffix">{bubbleSuffix}</span>}
            </>
          ) : (
            <span>{formatBubble(valueMax)}</span>
          )}
        </div>
      </div>
      <div className="sh-slider-track-wrap">
        <div className="sh-slider-rail" />
        <div
          className="sh-slider-fill"
          style={{ left: `${leftPct}%`, width: `${rightPct - leftPct}%` }}
        />
        <div className="sh-thumb-label sh-thumb-label--left" style={{ left: `${leftPct}%` }}>
          {formatThumb(valueMin)}
        </div>
        <div className="sh-thumb-label sh-thumb-label--right" style={{ left: `${rightPct}%` }}>
          {formatThumb(valueMax)}
        </div>
        <input
          type="range" min={min} max={max} step={step} value={valueMin}
          onChange={handleMin}
          className="sh-slider-input sh-slider-input--left"
        />
        <input
          type="range" min={min} max={max} step={step} value={valueMax}
          onChange={handleMax}
          className="sh-slider-input sh-slider-input--right"
        />
      </div>
      <div className="sh-slider-rail-labels">
        <span>{leftLabel}</span>
        <span>{rightLabel}</span>
      </div>
    </div>
  );
};

// ─── City Autocomplete Input ──────────────────────────────────────────────────
const CityAutocomplete = ({ placeholder, onSelect }) => {
  const [val, setVal]          = useState("");
  const [suggestions, setSugg] = useState([]);
  const [show, setShow]        = useState(false);
  const [selIdx, setSelIdx]    = useState(-1);
  const wrapRef  = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const h = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setShow(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const handleChange = (e) => {
    const v = e.target.value; setVal(v); setSelIdx(-1);
    if (v.length > 0) {
      setSugg(algerianCities.filter((c) => c.toLowerCase().includes(v.toLowerCase())).slice(0, 8));
      setShow(true);
    } else { setSugg([]); setShow(false); }
  };

  const handleSelect = (city) => {
    onSelect(city); setVal(""); setSugg([]); setShow(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (!show || !suggestions.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setSelIdx((p) => (p + 1) % suggestions.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setSelIdx((p) => (p - 1 + suggestions.length) % suggestions.length); }
    else if (e.key === "Enter" && selIdx >= 0) { e.preventDefault(); handleSelect(suggestions[selIdx]); }
    else if (e.key === "Escape") setShow(false);
  };

  return (
    <div className="sh-city-autocomplete" ref={wrapRef}>
      <div className="sh-city-input-wrap">
        <Search size={14} className="sh-city-input-icon" />
        <input
          ref={inputRef} type="text" value={val}
          placeholder={placeholder}
          onChange={handleChange} onKeyDown={handleKeyDown}
          onFocus={() => val.length > 0 && setShow(true)}
          autoComplete="off" className="sh-city-input"
        />
        {val && (
          <button className="sh-city-clear" type="button" onClick={() => { setVal(""); setSugg([]); setShow(false); }}>
            <X size={13} />
          </button>
        )}
      </div>
      {show && suggestions.length > 0 && (
        <ul className="sh-city-dropdown">
          {suggestions.map((city, i) => (
            <li
              key={city}
              className={`sh-city-option${i === selIdx ? " selected" : ""}`}
              onClick={() => handleSelect(city)}
            >
              <MapPin size={12} className="sh-city-pin" />
              <span>{city}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

// ─── Location Chip ────────────────────────────────────────────────────────────
const CHIP_STYLES = {
  origin:      { bg: "rgba(34,197,94,0.13)",  border: "rgba(34,197,94,0.4)",  color: "var(--app-green-dark)", glow: "rgba(34,197,94,0.2)"  },
  destination: { bg: "rgba(99,102,241,0.13)", border: "rgba(99,102,241,0.4)", color: "#6366f1", glow: "rgba(99,102,241,0.2)" },
  waypoint:    { bg: "rgba(245,158,11,0.13)", border: "rgba(245,158,11,0.4)", color: "#d97706", glow: "rgba(245,158,11,0.2)" },
};

const LocationChip = ({ label, type, onRemove }) => {
  const s = CHIP_STYLES[type] || CHIP_STYLES.origin;
  return (
    <span
      className="sh-loc-chip"
      style={{ background: s.bg, borderColor: s.border, boxShadow: `0 2px 8px ${s.glow}` }}
    >
      <MapPin size={11} style={{ color: s.color, flexShrink: 0 }} />
      <span className="sh-loc-chip-label" style={{ color: s.color }}>{label}</span>
      <button className="sh-loc-chip-remove" style={{ color: s.color }} onClick={onRemove} type="button">
        <X size={10} />
      </button>
    </span>
  );
};

// ─── Multi City Selector ──────────────────────────────────────────────────────
const MultiCitySelector = ({ label, selected, onAdd, onRemove, type }) => (
  <div className="shipments-filter-group">
    <label className="shipments-filter-label">{label}</label>
    <CityAutocomplete
      placeholder="Search and add a city…"
      onSelect={(city) => { if (!selected.includes(city)) onAdd(city); }}
    />
    {selected.length > 0 && (
      <div className="sh-loc-chips-row">
        {selected.map((c) => (
          <LocationChip key={c} label={c} type={type} onRemove={() => onRemove(c)} />
        ))}
      </div>
    )}
  </div>
);

// ─── Main Shipments Component ─────────────────────────────────────────────────
export default function Shipments({ onNavigate, onBack, refreshKey = 0, hasUnreadNotifications = false, userRole }) {
  const [activeTab,       setActiveTab]       = useState("all");
  const [activeNav,       setActiveNav]       = useState("shipments");
  const [shipments,       setShipments]       = useState([]);
  const [isLoading,       setIsLoading]       = useState(true);
  const [error,           setError]           = useState("");
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [filters,         setFilters]         = useState(() => loadStoredFilters());
  const [sort,            setSort]            = useState(() => loadStoredSort());

  const isAdmin = String(userRole || "").trim().toUpperCase() === "ADMIN";

  useEffect(() => { if (error) toastError(error); }, [error]);

  // ─── Single fetch function — called on mount AND on "Apply Filters" ──────────
  // Pass no argument (or INITIAL_FILTERS) to get all shipments.
  // Pass the current filters object to let the backend filter.
  const fetchShipments = useCallback(async (activeFilters = INITIAL_FILTERS, backendSortBy = null) => {
    setIsLoading(true);
    setError("");

    const storedUser   = JSON.parse(localStorage.getItem("user") || "{}");
    const fallbackName = storedUser?.full_Name || storedUser?.business_Name || storedUser?.name;

    try {
      // getShipments() now accepts a filters object and builds the query string internally
      const list = await getShipments(activeFilters, backendSortBy);
      setShipments(list.map((item, index) => normalizeShipment(item, index, fallbackName)));
    } catch {
      setError("Could not load shipments right now.");
      setShipments([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ─── On mount (and whenever refreshKey changes): fetch stored filters ───────
  useEffect(() => {
    fetchShipments(filters);
  }, [refreshKey, fetchShipments, filters]);

  useEffect(() => {
    localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(filters));
  }, [filters]);

  useEffect(() => {
    localStorage.setItem(SORT_STORAGE_KEY, JSON.stringify(sort));
  }, [sort]);

  // ─── processedShipments: now ONLY handles tab filtering ─────────────────────
  // All other filtering (price, city, cargo, date, weight, size) is done by the
  // backend. We no longer filter client-side.
  const processedShipments = useMemo(() => {
    const tabFiltered =
      activeTab === "all" ? shipments : shipments.filter((s) => s.status === activeTab);

    const getSortValue = (shipment) => {
      if (sort.field === "price") return shipment.priceValue ?? -Infinity;
      if (sort.field === "createdAt") return shipment.createdAtValue ?? -Infinity;
      if (sort.field === "shippingDate") return shipment.dateValue ?? -Infinity;
      if (sort.field === "quantity") return shipment.quantity ?? -Infinity;
      if (sort.field === "size") return shipment.size ?? -Infinity;
      return shipment.createdAtValue ?? -Infinity;
    };

    return [...tabFiltered].sort((a, b) => {
      const aVal = getSortValue(a);
      const bVal = getSortValue(b);
      if (aVal === bVal) return 0;
      return sort.dir === "asc" ? aVal - bVal : bVal - aVal;
    });
  }, [shipments, activeTab, sort]);

  const toggleArray   = useCallback((key, val) =>
    setFilters((p) => ({ ...p, [key]: p[key].includes(val) ? p[key].filter((v) => v !== val) : [...p[key], val] })), []);
  const addToArray    = useCallback((key, val) =>
    setFilters((p) => ({ ...p, [key]: p[key].includes(val) ? p[key] : [...p[key], val] })), []);
  const removeFromArr = useCallback((key, val) =>
    setFilters((p) => ({ ...p, [key]: p[key].filter((v) => v !== val) })), []);

  const clearFilters = useCallback(() => {
    setFilters(INITIAL_FILTERS);
    localStorage.removeItem(FILTERS_STORAGE_KEY);
    fetchShipments(INITIAL_FILTERS); // immediately re-fetch all with no filters
  }, [fetchShipments]);

  const hasActiveFilters = useMemo(() => (
    filters.origins.length > 0 || filters.destinations.length > 0 ||
    filters.productTypes.length > 0 || filters.vehicleTypes.length > 0 || filters.status ||
    filters.priceMin > 0 || filters.priceMax < MAX_PRICE_LIMIT ||
    filters.minQuantity > 0 || filters.maxQuantity < MAX_QUANTITY_LIMIT ||
    filters.minWeight > 0 || filters.maxWeight < MAX_WEIGHT_LIMIT ||
    filters.minSize > 0 || filters.maxSize < MAX_SIZE_LIMIT ||
    filters.afterDate || filters.beforeDate
  ), [filters]);

  const sanitizeFilters = useCallback((raw) => {
    const [minQuantity, maxQuantity] = normalizeRange(raw.minQuantity, raw.maxQuantity, 0, MAX_QUANTITY_LIMIT);
    const [minWeight, maxWeight] = normalizeRange(raw.minWeight, raw.maxWeight, 0, MAX_WEIGHT_LIMIT);
    const [minSize, maxSize] = normalizeRange(raw.minSize, raw.maxSize, 0, MAX_SIZE_LIMIT);
    const [priceMin, priceMax] = normalizeRange(raw.priceMin, raw.priceMax, 0, MAX_PRICE_LIMIT);

    return {
      ...raw,
      minQuantity,
      maxQuantity,
      minWeight,
      maxWeight,
      minSize,
      maxSize,
      priceMin,
      priceMax,
    };
  }, []);

  const handleNav = (tab) => {
    setActiveNav(tab);
    if (tab === "home")    onNavigate("dashboard");
    if (tab === "routes")  onNavigate("routes");
    if (tab === "profile") onNavigate("profile");
  };

  const toggleSortDir  = () => setSort((s) => ({ ...s, dir: s.dir === "asc" ? "desc" : "asc" }));
  const ActiveSortIcon = SORT_FIELDS.find((f) => f.value === sort.field)?.Icon || ArrowUpDown;

  return (
    <div className="sh-screen">
      <div className="sh-container">

        {/* ── Header ─────────────────────────────────────────────────────── */}
        <div className="sh-header">
          <div className="sh-logo-row">
            <div className="sh-logo-box">
              <img src={logoSvg} alt="Wesselli logo" className="sh-logo-mark" />
            </div>
            <span className="sh-brand">WESSELLI</span>
          </div>
          <div className="sh-header-icons">
            <button className="sh-icon-btn sh-bell" onClick={() => onNavigate("notifications")}>
              <Bell size={20} />
              {hasUnreadNotifications && <span className="sh-notif-dot" />}
            </button>
            <ThemeToggle />
          </div>
        </div>

        <div className="sh-body">
          {/* Tabs */}
          <div className="sh-tabs">
            {[{key:"all",label:"All Shipments"},{key:"PENDING",label:"Pending"}].map(({key,label}) => (
              <button key={key} className={`sh-tab${activeTab===key?" sh-tab--active":""}`} onClick={() => setActiveTab(key)}>
                {label}
              </button>
            ))}
          </div>

          {/* CTA */}
          <div className="sh-cta-card">
            <h3 className="sh-cta-title">Have something to ship?</h3>
            <p className="sh-cta-sub">Create a new request and reach thousands of shippers nearby.</p>
            <button className="sh-cta-btn" onClick={() => onNavigate("createShipment")}>
              <Plus size={17} /> Create Post
            </button>
          </div>

          {/* Section row */}
          <div className="sh-section-row">
            <h2 className="sh-section-title">Explore Shipments</h2>
            <div className="sh-section-controls">
              <div className="sh-sort-row">
                <ActiveSortIcon size={12} className="sh-sort-icon" />
                <select className="sh-sort-select" value={sort.field} onChange={(e) => {
                  const newField = e.target.value;
                  setSort((s) => ({...s, field: newField}));
                  if (newField === "status" && isAdmin) {
                    fetchShipments(filters, "status");
                  }
                }}>
                  {SORT_FIELDS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
                  {isAdmin && <option value="status">Status</option>}
                </select>
                <button className="sh-sort-dir-btn" onClick={toggleSortDir}>
                  {sort.dir==="asc" ? <ChevronUp size={13}/> : <ChevronDown size={13}/>}
                </button>
              </div>
              <button className="sh-filter-btn" onClick={() => setShowFilterModal(true)}>
                <SlidersHorizontal size={13} />
                Filter
                {hasActiveFilters && <span className="shipments-filter-active-dot" />}
              </button>
            </div>
          </div>

          {/* Count */}
          {!isLoading && !error && (
            <p className="sh-results-count">
              <Package size={11} className="sh-results-icon" />
              {processedShipments.length} shipment{processedShipments.length !== 1 ? "s" : ""}
            </p>
          )}

          {/* Cards */}
          {isLoading ? (
            <div className="sh-empty-state">
              <Truck size={32} className="sh-loading-icon" />
              Loading shipments…
            </div>
          ) : error ? (
            <div className="sh-empty-state">{error}</div>
          ) : processedShipments.length === 0 ? (
            <div className="sh-empty-state">
              <Package size={32} className="sh-empty-icon" />
              Nothing to explore right now.
            </div>
          ) : processedShipments.map((s) => (
            <div role="button" tabIndex={0} key={s.id} className="sh-card" onClick={() => onNavigate("shipmentDetails", { shipmentId: s.id })}>

              {/* Top row */}
              <div className="sh-card-top">
                <button
                  className="sh-avatar" type="button"
                  onClick={(e) => { e.stopPropagation(); if (s.ownerId) onNavigate("publicProfile",{userId:s.ownerId,from:"shipments"}); }}
                >
                  {s.ownerPhoto
                    ? <img src={resolveMediaUrl(s.ownerPhoto)} alt={s.name} className="sh-avatar-img" />
                    : <User size={18} color="#9ca3af" />
                  }
                </button>
                <div className="sh-card-info">
                  <button type="button" className={`sh-card-name${s.ownerId ? " sh-card-name--link" : ""}`}
                    onClick={(e) => { e.stopPropagation(); if (s.ownerId) onNavigate("publicProfile",{userId:s.ownerId,from:"shipments"}); }}
                  >{s.name}</button>
                  <span className="sh-card-time">
                    <Clock size={11} className="sh-card-time-icon" />
                    {s.time}
                  </span>
                </div>
                <div className="sh-price-badge">
                  <span className="sh-price-badge-currency">DA</span>
                  <span className="sh-price-badge-amount">
                    {s.priceValue != null ? s.priceValue.toLocaleString("fr-DZ") : "—"}
                  </span>
                </div>
              </div>

              {/* Description */}
              <p className="sh-card-description">{s.specialInformation || "No description provided."}</p>

              {/* Route Timeline */}
              <div className="sh-route-timeline">
                <div className="sh-rt-stop">
                  <div className="sh-rt-left">
                    <div className="sh-rt-dot sh-rt-dot--origin">
                      <MapPin size={9} />
                    </div>
                    <div className="sh-rt-line sh-rt-line--green" />
                  </div>
                  <div className="sh-rt-content">
                    <span className="sh-rt-label">FROM</span>
                    <span className="sh-rt-value">{s.origin}</span>
                  </div>
                </div>
                {s.waypoints?.map((wp, i) => (
                  <div key={i} className="sh-rt-stop">
                    <div className="sh-rt-left">
                      <div className="sh-rt-dot sh-rt-dot--way">
                        <Milestone size={8} />
                      </div>
                      <div className="sh-rt-line sh-rt-line--amber" />
                    </div>
                    <div className="sh-rt-content">
                      <span className="sh-rt-label">STOP {i+1}</span>
                      <span className="sh-rt-value">{wp}</span>
                    </div>
                  </div>
                ))}
                <div className="sh-rt-stop">
                  <div className="sh-rt-left">
                    <div className="sh-rt-dot sh-rt-dot--dest">
                      <Navigation size={9} />
                    </div>
                  </div>
                  <div className="sh-rt-content">
                    <span className="sh-rt-label">TO</span>
                    <span className="sh-rt-value">{s.destination}</span>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="sh-card-footer">
                <div className="sh-card-tags">
                  {s.productType && (
                    <span className="sh-tag">
                      <Tag size={11} />
                      {CARGO_TYPES.find((c) => c.product === s.productType)?.icon || ""} {s.productType}
                    </span>
                  )}
                  {s.weight && <span className="sh-tag"><Weight size={11} />{s.weight}</span>}
                  {s.quantity != null && <span className="sh-tag"><Layers size={11}/>{s.quantity}</span>}
                  {s.date && <span className="sh-tag"><CalendarDays size={11}/>{s.date}</span>}
                  <span className={`sh-status-badge sh-status-badge--${toStatusKey(s.status)}`}>
                    {s.status === "DELIVERED" ? <CheckCircle2 size={10}/> : s.status === "IN_TRANSIT" ? <Clock size={10}/> : <Package size={10}/>}
                    {formatShipmentStatus(s.status)}
                  </span>
                </div>
                <div className="sh-card-actions">
                  {s.ownerId && (
                    <button className="sh-action-btn" onClick={(e) => { e.stopPropagation(); onNavigate("publicProfile",{userId:s.ownerId,from:"shipments"}); }}>
                      <User size={12} /> Profile
                    </button>
                  )}
                  <button className="sh-action-btn sh-action-btn--primary" onClick={(e) => { e.stopPropagation(); onNavigate("shipmentDetails",{shipmentId:s.id}); }}>
                    Details →
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* FAB */}
        <button className="sh-fab" onClick={() => onNavigate("createShipment")}>
          <Plus size={24} color="white" />
        </button>

        {/* Bottom Nav */}
        <div className="sh-bottom-nav">
          {[
            { key:"home",      label:"HOME",      Icon:Home },
            { key:"shipments", label:"SHIPMENTS", Icon:Truck },
            { key:"routes",    label:"ROUTES",    Icon:Navigation },
            { key:"profile",   label:"PROFILE",   Icon:User },
          ].map(({key, label, Icon}) => (
            <button key={key} className={`sh-nav-item${activeNav===key?" sh-nav-item--active":""}`} onClick={() => handleNav(key)}>
              <Icon size={22} color={activeNav===key?"var(--app-green)":"#9ca3af"} />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── Filter Modal ─────────────────────────────────────────────────────── */}
      {showFilterModal && (
        <div role="button" tabIndex={0} className="shipments-filter-overlay" onClick={() => setShowFilterModal(false)}>
          <div role="button" tabIndex={0} className="shipments-filter-modal" onClick={(e) => e.stopPropagation()}>

            <div className="shipments-filter-header">
              <div className="shipments-filter-header-row">
                <SlidersHorizontal size={18} className="shipments-filter-header-icon" />
                <h3 className="shipments-filter-title">Filter Shipments</h3>
              </div>
              <button className="shipments-filter-close" onClick={() => setShowFilterModal(false)}>
                <X size={18} />
              </button>
            </div>

            <div className="shipments-filter-body">

              {/* Status */}
              <div className="shipments-filter-group">
                <label className="shipments-filter-label">Status</label>
                <div className="shipments-status-options">
                  {[{value:"",label:"All",Icon:Package},{value:"PENDING",label:"Pending",Icon:Clock},{value:"IN_TRANSIT",label:"In Transit",Icon:CheckCircle2},{value:"DELIVERED",label:"Delivered",Icon:CheckCircle2}].map(({value,label,Icon:Ic}) => (
                    <button key={value}
                      className={`shipments-status-btn${filters.status===value?" active":""}`}
                      onClick={() => setFilters((p) => ({...p, status:value}))}
                    >
                      <Ic size={13} />{label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Slider */}
              <div className="shipments-filter-group">
                <label className="shipments-filter-label">
                  <DollarSign size={13} className="shipments-filter-label-icon" />
                  Price Range
                </label>
                <DualRangeSlider
                  min={0} max={MAX_PRICE_LIMIT}
                  step={500}
                  minGap={500}
                  valueMin={filters.priceMin} valueMax={filters.priceMax}
                  BubbleIcon={DollarSign}
                  formatThumb={(v) =>
                    v >= MAX_PRICE_LIMIT ? "∞" : v >= 1000 ? `${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}K` : String(v)
                  }
                  formatBubble={(v) => v >= MAX_PRICE_LIMIT ? "No limit" : `${v.toLocaleString("fr-DZ")} DA`}
                  minLabel="0 DA"
                  maxLabel="500 000+ DA"
                  showInputs={true}
                  inputStep={500}
                  bubbleSuffix="DA"
                  onChange={(mn,mx) => setFilters((p) => ({...p, priceMin:mn, priceMax:mx}))}
                />
              </div>

              {/* Origins */}
              <MultiCitySelector label="Origin Cities" selected={filters.origins}
                onAdd={(c) => addToArray("origins",c)} onRemove={(c) => removeFromArr("origins",c)} type="origin" />

              {/* Destinations */}
              <MultiCitySelector label="Destination Cities" selected={filters.destinations}
                onAdd={(c) => addToArray("destinations",c)} onRemove={(c) => removeFromArr("destinations",c)} type="destination" />

              {/* Vehicle types */}
              <div className="shipments-filter-group">
                <label className="shipments-filter-label">
                  <Truck size={13} className="shipments-filter-label-icon" />
                  Available Vehicles
                </label>
                <div className="sh-category-grid">
                  {VEHICLE_TYPES.map((opt) => (
                    <button
                      key={opt.vehicle}
                      type="button"
                      className={`sh-cat-chip${filters.vehicleTypes.includes(opt.vehicle) ? " active" : ""}`}
                      onClick={() => toggleArray("vehicleTypes", opt.vehicle)}
                    >
                      <span className="sh-cat-icon">{opt.icon}</span>
                      <span className="sh-cat-label">{opt.vehicleFr}</span>
                      <span className="sh-cat-sub">{opt.vehicle}</span>
                      {filters.vehicleTypes.includes(opt.vehicle) && <CheckCircle2 size={11} className="sh-cat-check" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category */}
              <div className="shipments-filter-group">
                <label className="shipments-filter-label">
                  <Tag size={13} className="shipments-filter-label-icon" />
                  Category
                </label>
                <div className="sh-category-grid">
                  {CARGO_TYPES.map((opt) => {
                    const activeCargo   = filters.productTypes.includes(opt.product);
                    const activeVehicle = filters.vehicleTypes.includes(opt.vehicle);
                    const active        = activeCargo || activeVehicle;
                    return (
                      <button
                        key={opt.product}
                        type="button"
                        className={`sh-cat-chip${active ? " active" : ""}`}
                        onClick={() => {
                          toggleArray("productTypes", opt.product);
                          toggleArray("vehicleTypes", opt.vehicle);
                        }}
                      >
                        <span className="sh-cat-icon">{opt.icon}</span>
                        <span className="sh-cat-label">{opt.product}</span>
                        <span className="sh-cat-sub">{opt.vehicleFr}</span>
                        {active && <CheckCircle2 size={11} className="sh-cat-check" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quantity */}
              <div className="shipments-filter-group">
                <label className="shipments-filter-label">
                  <Layers size={13} className="shipments-filter-label-icon" />
                  Quantity (units)
                </label>
                <DualRangeSlider
                  min={0} max={MAX_QUANTITY_LIMIT}
                  step={1}
                  valueMin={filters.minQuantity} valueMax={filters.maxQuantity}
                  BubbleIcon={Layers}
                  formatThumb={(v) => `${v}`}
                  formatBubble={(v) => `${v} unit${v === 1 ? "" : "s"}`}
                  minLabel="0"
                  maxLabel={`${MAX_QUANTITY_LIMIT}+`}
                  showInputs={true}
                  inputStep={1}
                  bubbleSuffix="units"
                  onChange={(mn, mx) => setFilters((p) => ({ ...p, minQuantity: mn, maxQuantity: mx }))}
                />
              </div>

              {/* Weight */}
              <div className="shipments-filter-group">
                <label className="shipments-filter-label">
                  <Weight size={13} className="shipments-filter-label-icon" />
                  Weight (t)
                </label>
                <DualRangeSlider
                  min={0} max={MAX_WEIGHT_LIMIT}
                  step={0.1}
                  minGap={0.1}
                  valueMin={filters.minWeight} valueMax={filters.maxWeight}
                  BubbleIcon={Weight}
                  formatThumb={(v) => `${v}`}
                  formatBubble={(v) => `${v} t`}
                  minLabel="0 t"
                  maxLabel="30+ t"
                  showInputs={true}
                  inputStep={0.1}
                  bubbleSuffix="t"
                  onChange={(mn, mx) => setFilters((p) => ({ ...p, minWeight: mn, maxWeight: mx }))}
                />
              </div>

              {/* Size */}
              <div className="shipments-filter-group">
                <label className="shipments-filter-label">
                  <Package size={13} className="shipments-filter-label-icon" />
                  Size (m³)
                </label>
                <DualRangeSlider
                  min={0} max={MAX_SIZE_LIMIT}
                  step={0.5}
                  minGap={0.5}
                  valueMin={filters.minSize} valueMax={filters.maxSize}
                  BubbleIcon={Package}
                  formatThumb={(v) => `${v}`}
                  formatBubble={(v) => `${v} m³`}
                  minLabel="0 m³"
                  maxLabel="120+ m³"
                  showInputs={true}
                  inputStep={0.5}
                  bubbleSuffix="m³"
                  onChange={(mn, mx) => setFilters((p) => ({ ...p, minSize: mn, maxSize: mx }))}
                />
              </div>

              {/* Date range */}
              <div className="shipments-filter-group">
                <label className="shipments-filter-label">
                  <CalendarDays size={13} className="shipments-filter-label-icon" />
                  Shipping Date Range
                </label>
                <div className="sh-date-range">
                  <div className="sh-date-field">
                    <span className="shipments-date-field-label">After</span>
                    <input type="date" className="shipments-filter-input" value={filters.afterDate}
                      onChange={(e) => setFilters((p) => ({...p,afterDate:e.target.value}))} />
                  </div>
                  <div className="sh-date-field">
                    <span className="shipments-date-field-label">Before</span>
                    <input type="date" className="shipments-filter-input" value={filters.beforeDate}
                      onChange={(e) => setFilters((p) => ({...p,beforeDate:e.target.value}))} />
                  </div>
                </div>
              </div>

            </div>

            <div className="shipments-filter-footer">
              {/* Clear: reset filters state + re-fetch all */}
              <button className="shipments-filter-clear" onClick={clearFilters}>
                <X size={14} /> Clear All
              </button>
              {/* Apply: close modal + fetch with current filters */}
              <button
                className="shipments-filter-apply"
                onClick={() => {
                  const sanitized = sanitizeFilters(filters);
                  setFilters(sanitized);
                  setShowFilterModal(false);
                  fetchShipments(sanitized); // ← sends filters to backend
                }}
              >
                <CheckCircle2 size={14} /> Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}