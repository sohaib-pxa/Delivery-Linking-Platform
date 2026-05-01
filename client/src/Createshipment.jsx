import React, { useState, useEffect, useRef } from "react";
import ThemeToggle from "./ThemeToggle";
import "./Createshipment.css";
import { createShipment } from "./services/shipmentService";
import { uploadPhoto } from "./services/uploadService";
import { toastError, toastSuccess } from "./services/toastService";

// ─── Product Types ────────────────────────────────────────────────────────────
const CARGO_TYPES = [
  { product: "Small Parcels",           vehicle: "Small Van",          vehicleFr: "Camionnette",       icon: "📦" },
  { product: "Furniture",               vehicle: "Fourgon",            vehicleFr: "Fourgon",           icon: "🛋️" },
  { product: "Electronics / Fragile",   vehicle: "Closed Box Van",     vehicleFr: "Fourgon Fermé",     icon: "📺" },
  { product: "Perishables / Food",      vehicle: "Refrigerated Truck", vehicleFr: "Frigo",             icon: "🧊" },
  { product: "Agricultural Products",   vehicle: "Open-Slat Truck",    vehicleFr: "Maraîcher",         icon: "🌾" },
  { product: "Construction Materials",  vehicle: "Dropside Truck",     vehicleFr: "Camion à ridelles", icon: "🏗️" },
  { product: "Industrial / Bulk",       vehicle: "Semi-trailer",       vehicleFr: "Semi-remorque",     icon: "🏭" },
  { product: "Liquids & Chemicals",     vehicle: "Tanker",             vehicleFr: "Citerne",           icon: "🛢️" },
  { product: "Livestock",               vehicle: "Livestock Carrier",  vehicleFr: "Camion à Bétail",   icon: "🐄" },
  { product: "Towing & Recovery",       vehicle: "Tow Truck",          vehicleFr: "Dépanneuse",        icon: "🔧" },
];

// ─── Vehicle Types ────────────────────────────────────────────────────────────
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

const priorities = ["Normal", "High", "Urgent"];

const algerianCities = [
  "Adrar", "Chlef", "Laghouat", "Oum El Bouaghi", "Batna", "Béjaïa", "Biskra", "Béchar", "Blida", "Bouira",
  "Tamanrasset", "Tébessa", "Tlemcen", "Tiaret", "Tizi Ouzou", "Algiers", "Djelfa", "Jijel", "Sétif", "Saïda",
  "Skikda", "Sidi Bel Abbès", "Annaba", "Guelma", "Constantine", "Médéa", "Mostaganem", "M'Sila", "Mascara",
  "Ouargla", "Oran", "El Bayadh", "Illizi", "Bordj Bou Arréridj", "Boumerdès", "El Tarf", "Tindouf", "Tissemsilt",
  "El Oued", "Khenchela", "Souk Ahras", "Tipaza", "Mila", "Aïn Defla", "Naâma", "Aïn Témouchent", "Ghardaïa",
  "Relizane", "Timimoun", "Bordj Badji Mokhtar", "Ouled Djellal", "Béni Abbès", "In Salah", "In Guezzam",
  "Touggourt", "Djanet", "El M'Ghair", "El Menia",
];

// ─── API: Fetch Suggestions ───────────────────────────────────────────────────
// Calls your existing suggestRoutes controller unchanged.
// Your controller does: res.json(availableTrucks, suggestedRoutes, counter)
// Express only serialises the FIRST argument of res.json(), so the raw
// response body is just the availableTrucks array.
// We read that as trucks, and routes stays empty until you fix the controller
// to return an object. The UI handles both cases gracefully.
const fetchSuggestions = async (origin, destination) => {
  const token = localStorage.getItem("token");
  const params = new URLSearchParams({
    origin,
    destination,
  });

  const res = await fetch(`http://localhost:4000/api/match/routes?${params.toString()}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) {
    if (res.status === 400) throw new Error("Please enter both pickup and delivery cities.");
    if (res.status === 401) throw new Error("Please login first.");
    throw new Error(`Failed to fetch suggestions (${res.status})`);
  }
  const data = await res.json();
  if (data && !Array.isArray(data) && (data.availableTrucks || data.suggestedRoutes)) {
    return {
      availableTrucks: data.availableTrucks ?? [],
      suggestedRoutes: data.suggestedRoutes ?? [],
    };
  }
  return { availableTrucks: [], suggestedRoutes: [] };
};

// ═══════════════════════════════════════════════════════════════════════════════
// SUGGESTED SHEET SUB-COMPONENTS
// ═══════════════════════════════════════════════════════════════════════════════

// ─── Star Rating ──────────────────────────────────────────────────────────────
const Stars = ({ rating }) => {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  return (
    <span className="sg-stars">
      {Array.from({ length: 5 }, (_, i) => (
        <svg
          key={i} width="11" height="11" viewBox="0 0 24 24"
          fill={i < full ? "#22c55e" : i === full && half ? "url(#half)" : "none"}
          stroke="#22c55e" strokeWidth="2"
        >
          {i === full && half && (
            <defs>
              <linearGradient id="half">
                <stop offset="50%" stopColor="#22c55e" />
                <stop offset="50%" stopColor="transparent" />
              </linearGradient>
            </defs>
          )}
          <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
        </svg>
      ))}
      <span className="sg-rating-num">{rating}</span>
    </span>
  );
};

// ─── User Card — reads raw Prisma user shape ──────────────────────────────────
const UserCard = ({ user, selected, onSelect }) => {
  const profile      = user.individual || user.business || null;
  const isIndividual = !!user.individual;
  const displayName  = isIndividual
    ? (user.individual?.full_Name || "Unknown")
    : (user.business?.business_Name || "Unknown");
  const initials     = displayName.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
  const vehicleLabel = user.vehicles?.[0]?.type || "N/A";
  const cityLabel    = isIndividual
    ? (user.individual?.location || "—")
    : ((user.business?.locations && user.business.locations[0]) || "—");
  const isVerified   = user.isVerified ?? false;

  return (
    <div
      className={`sg-user-card${selected ? " sg-user-card--active" : ""}`}
      onClick={() => onSelect(user.id)}
    >
      <div className="sg-avatar">
        {initials}
        {isVerified && (
          <span className="sg-verified-badge">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="#22c55e">
              <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </span>
        )}
      </div>
      <div className="sg-user-info">
        <div className="sg-user-name">{displayName}</div>
        <div className="sg-user-meta">
          <span className="sg-meta-chip">🚛 {vehicleLabel}</span>
          <span className="sg-meta-chip">📍 {cityLabel}</span>
        </div>
      </div>
      <div className={`sg-select-dot${selected ? " sg-select-dot--active" : ""}`}>
        {selected && (
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <polyline points="2,6 5,9 10,3" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </div>
    </div>
  );
};

// ─── Route Card — adapted to real Prisma route shape ─────────────────────────
const RouteCard = ({ route, selected, onSelect }) => {
  const fromCity  = route.origin      || route.from || "—";
  const toCity    = route.destination || route.to   || "—";
  const stopCount = route.waypoints?.length ?? 0;
  const isPopular = route.popular ?? false;

  return (
    <div
      className={`sg-route-card${selected ? " sg-route-card--active" : ""}`}
      onClick={() => onSelect(route.id)}
    >
      {isPopular && <span className="sg-popular-badge">🔥 Popular</span>}
      <div className="sg-route-path">
        <div className="sg-route-city">
          <span className="sg-route-dot sg-route-dot--green" />
          <span>{fromCity}</span>
        </div>
        <div className="sg-route-line">
          <svg width="100%" height="2" viewBox="0 0 100 2" preserveAspectRatio="none">
            <line x1="0" y1="1" x2="100" y2="1" stroke="#22c55e" strokeWidth="1.5" strokeDasharray="4 3" />
          </svg>
          {route.distance && <span className="sg-route-distance">{route.distance}</span>}
        </div>
        <div className="sg-route-city sg-route-city--right">
          <span className="sg-route-dot sg-route-dot--gray" />
          <span>{toCity}</span>
        </div>
      </div>
      <div className="sg-route-meta">
        {route.duration && <span className="sg-route-stat">⏱ {route.duration}</span>}
        {stopCount > 0  && <span className="sg-route-stat">📍 {stopCount} stops</span>}
        {route.price    && <span className="sg-route-price">{route.price}</span>}
      </div>
      <div className={`sg-select-dot${selected ? " sg-select-dot--active" : ""}`}>
        {selected && (
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <polyline points="2,6 5,9 10,3" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </div>
    </div>
  );
};

// ─── Suggested Sheet — no mock data, uses real props ─────────────────────────
const SuggestedSheet = ({ visible, onClose, onApply, trucks = [], routes = [], loading = false }) => {
  const [tab, setTab]                       = useState("users");
  const [selectedUsers, setSelectedUsers]   = useState([]);
  const [selectedRoutes, setSelectedRoutes] = useState([]);
  const [userSearch, setUserSearch]         = useState("");
  const [routeSearch, setRouteSearch]       = useState("");
  const [animIn, setAnimIn]                 = useState(false);

  useEffect(() => {
    if (visible) {
      setTimeout(() => setAnimIn(true), 10);
      setSelectedUsers([]);
      setSelectedRoutes([]);
      setUserSearch("");
      setRouteSearch("");
    } else {
      setAnimIn(false);
    }
  }, [visible]);

  if (!visible) return null;

  const toggleUser  = (id) => setSelectedUsers(p  => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);
  const toggleRoute = (id) => setSelectedRoutes(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);

  const filteredUsers = trucks.filter(u => {
    const isInd   = !!u.individual;
    const name    = (isInd ? u.individual?.full_Name : u.business?.business_Name || "").toLowerCase();
    const vehicle = (u.vehicles?.[0]?.type || "").toLowerCase();
    const city    = (isInd ? u.individual?.location : (u.business?.locations?.[0] || "")).toLowerCase();
    const q       = userSearch.toLowerCase();
    return name.includes(q) || vehicle.includes(q) || city.includes(q);
  });

  const filteredRoutes = routes.filter(r => {
    const from = (r.origin || r.from || "").toLowerCase();
    const to   = (r.destination || r.to || "").toLowerCase();
    const q    = routeSearch.toLowerCase();
    return from.includes(q) || to.includes(q);
  });

  const totalSelected = selectedUsers.length + selectedRoutes.length;
  const handleClear   = () => { setSelectedUsers([]); setSelectedRoutes([]); };
  const handleApply   = () => { onApply?.({ users: selectedUsers, routes: selectedRoutes }); onClose(); };

  return (
    <>
      <div className={`sg-backdrop${animIn ? " sg-backdrop--visible" : ""}`} onClick={onClose} />
      <div className={`sg-sheet${animIn ? " sg-sheet--visible" : ""}`}>

        {/* Handle */}
        <div className="sg-handle-wrap"><div className="sg-handle" /></div>

        {/* Header */}
        <div className="sg-sheet-header">
          <div className="sg-sheet-title-row">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" />
              <circle cx="9" cy="7" r="4" stroke="#22c55e" strokeWidth="2" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <span className="sg-sheet-title">Suggested</span>
            {totalSelected > 0 && <span className="sg-badge">{totalSelected}</span>}
          </div>
          <button className="sg-close-btn" onClick={onClose} type="button">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="sg-tabs">
          <button type="button" className={`sg-tab${tab === "users" ? " sg-tab--active" : ""}`} onClick={() => setTab("users")}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
            </svg>
            Users
            {selectedUsers.length > 0 && <span className="sg-tab-count">{selectedUsers.length}</span>}
          </button>
          <button type="button" className={`sg-tab${tab === "routes" ? " sg-tab--active" : ""}`} onClick={() => setTab("routes")}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 12h18M3 6h18M3 18h18" strokeLinecap="round" />
            </svg>
            Routes
            {selectedRoutes.length > 0 && <span className="sg-tab-count">{selectedRoutes.length}</span>}
          </button>
        </div>

        {/* Search */}
        <div className="sg-search-wrap">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" className="sg-search-icon">
            <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2" />
            <path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <input
            className="sg-search" type="text"
            placeholder={tab === "users" ? "Search drivers, vehicles, cities…" : "Search cities…"}
            value={tab === "users" ? userSearch : routeSearch}
            onChange={e => tab === "users" ? setUserSearch(e.target.value) : setRouteSearch(e.target.value)}
          />
          {(tab === "users" ? userSearch : routeSearch) && (
            <button type="button" className="sg-search-clear"
              onClick={() => tab === "users" ? setUserSearch("") : setRouteSearch("")}>×</button>
          )}
        </div>

        {/* Content */}
        <div className="sg-content">
          {loading ? (
            <div className="sg-empty">Loading suggestions…</div>
          ) : tab === "users" ? (
            filteredUsers.length > 0
              ? filteredUsers.map(u => (
                  <UserCard key={u.id} user={u} selected={selectedUsers.includes(u.id)} onSelect={toggleUser} />
                ))
              : <div className="sg-empty">
                  {trucks.length === 0 ? "No available drivers for this route" : "No drivers match your search"}
                </div>
          ) : (
            filteredRoutes.length > 0
              ? filteredRoutes.map(r => (
                  <RouteCard key={r.id} route={r} selected={selectedRoutes.includes(r.id)} onSelect={toggleRoute} />
                ))
              : <div className="sg-empty">
                  {routes.length === 0 ? "No matching routes found" : "No routes match your search"}
                </div>
          )}
        </div>

        {/* Footer */}
        <div className="sg-sheet-footer">
          <button type="button" className="sg-clear-btn" onClick={handleClear}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
            Clear All
          </button>
          <button type="button" className="sg-apply-btn" onClick={handleApply}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <polyline points="20,6 9,17 4,12" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Apply{totalSelected > 0 ? ` (${totalSelected})` : ""}
          </button>
        </div>

      </div>
    </>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// CREATE SHIPMENT SUB-COMPONENTS
// ═══════════════════════════════════════════════════════════════════════════════

// ─── City Autocomplete ────────────────────────────────────────────────────────
const CityAutocomplete = ({ value, onChange, placeholder }) => {
  const [inputValue, setInputValue]           = useState(value || "");
  const [suggestions, setSuggestions]         = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex]     = useState(-1);
  const wrapperRef = useRef(null);
  const inputRef   = useRef(null);

  useEffect(() => { setInputValue(value || ""); }, [value]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setShowSuggestions(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleInputChange = (e) => {
    const v = e.target.value;
    setInputValue(v); setSelectedIndex(-1);
    if (v.length > 0) {
      setSuggestions(algerianCities.filter(c => c.toLowerCase().includes(v.toLowerCase())).slice(0, 10));
      setShowSuggestions(true);
    } else { setSuggestions([]); setShowSuggestions(false); }
    onChange(v);
  };

  const handleSelectCity = (city) => {
    setInputValue(city); setSuggestions([]); setShowSuggestions(false);
    onChange(city); inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (!showSuggestions || !suggestions.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setSelectedIndex(p => (p + 1) % suggestions.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setSelectedIndex(p => (p - 1 + suggestions.length) % suggestions.length); }
    else if (e.key === "Enter" && selectedIndex >= 0) { e.preventDefault(); handleSelectCity(suggestions[selectedIndex]); }
    else if (e.key === "Escape") setShowSuggestions(false);
  };

  return (
    <div className="city-autocomplete-cs" ref={wrapperRef}>
      <div className="cs-input-icon-wrap">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="cs-input-icon">
          <circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="2" />
          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" stroke="currentColor" strokeWidth="2" />
        </svg>
        <input
          ref={inputRef} type="text" className="cs-input cs-input--with-icon"
          placeholder={placeholder} value={inputValue}
          onChange={handleInputChange} onKeyDown={handleKeyDown}
          onFocus={() => inputValue.length > 0 && setShowSuggestions(true)}
          autoComplete="off"
        />
      </div>
      {showSuggestions && suggestions.length > 0 && (
        <ul className="city-suggestions-cs">
          {suggestions.map((city, i) => (
            <li
              key={city}
              className={`city-suggestion-item-cs ${i === selectedIndex ? "selected" : ""}`}
              onClick={() => handleSelectCity(city)}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" className="city-suggestion-icon-cs">
                <circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="2" />
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" stroke="currentColor" strokeWidth="2" />
              </svg>
              <span>{city}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

// ─── Chip Grid Selector ───────────────────────────────────────────────────────
const ChipGrid = ({ options, selected, onToggle, labelKey, subKey, iconKey, single = false }) => {
  const [showAll, setShowAll] = useState(false);
  const visibleOptions = showAll ? options : options.slice(0, 5);

  return (
    <div className="cs-chip-grid">
      {visibleOptions.map((opt) => {
        const val    = opt[labelKey];
        const sub    = opt[subKey];
        const icon   = opt[iconKey];
        const active = single ? selected === val : selected.includes(val);
        return (
          <button
            key={val} type="button"
            className={`cs-chip${active ? " cs-chip--active" : ""}`}
            onClick={() => onToggle(val)}
          >
            <span className="cs-chip-icon">{icon}</span>
            <span className="cs-chip-label">{val}</span>
            {sub && <span className="cs-chip-sub">{sub}</span>}
            {active && (
              <span className="cs-chip-check">
                <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                  <polyline points="2,6 5,9 10,3" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            )}
          </button>
        );
      })}
      {!showAll && options.length > 5 && (
        <button
          type="button"
          className="cs-chip"
          onClick={() => setShowAll(true)}
        >
          <span className="cs-chip-icon">➕</span>
          <span className="cs-chip-label">See All</span>
          <span className="cs-chip-sub">{options.length - 5} more</span>
        </button>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════
export default function CreateShipment({ onBack, onCreated }) {
  const [form, setForm] = useState({
    title: "",
    productType: "",
    vehicleTypes: [],
    quantity: "",
    weight: "",
    volume: "",
    price: "",
    pickup: "",
    delivery: "",
    date: "",
    time: "",
    priority: "Normal",
    description: "",
  });
  const [photos, setPhotos]               = useState([]);
  const [loading, setLoading]             = useState(false);
  const [success, setSuccess]             = useState(false);
  const [mounted, setMounted]             = useState(false);
  const [showSuggested, setShowSuggested] = useState(false);

  // ── Suggestion state ──────────────────────────────────────────────────────
  const [suggestData, setSuggestData]       = useState({ trucks: [], routes: [] });
  const [suggestLoading, setSuggestLoading] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 30);
    return () => clearTimeout(t);
  }, []);

  const handleChange = (field, value) => setForm(p => ({ ...p, [field]: value }));

  const handleProductType = (val) => {
    setForm(p => ({ ...p, productType: p.productType === val ? "" : val }));
  };

  const handleVehicleToggle = (val) => {
    setForm(p => ({
      ...p,
      vehicleTypes: p.vehicleTypes.includes(val)
        ? p.vehicleTypes.filter(v => v !== val)
        : [...p.vehicleTypes, val],
    }));
  };

  const handlePhotosChange = (e) => {
    setPhotos(Array.from(e.target.files || []).slice(0, 5));
  };

  const handleSuggestedApply = ({ users, routes }) => {
    console.log("Suggested users selected:", users);
    console.log("Suggested routes selected:", routes);
  };

  const isValidCity = (city) => {
    if (!city || !city.trim()) return false;
    return algerianCities.some(c => c.toLowerCase() === city.toLowerCase().trim());
  };

  // Suggest button is only enabled when BOTH cities are valid Algerian cities
  const canSuggest = isValidCity(form.pickup) && isValidCity(form.delivery);

  // ── Suggest click — fetches real data from backend, then opens sheet ──────
  const handleSuggestClick = async () => {
    if (!canSuggest) return;
    try {
      setSuggestLoading(true);
      const data = await fetchSuggestions(form.pickup.trim(), form.delivery.trim());
      setSuggestData({
        trucks: data.availableTrucks,
        routes: data.suggestedRoutes,
      });
      setShowSuggested(true);
    } catch (err) {
      toastError("Could not load suggestions. Please try again.");
    } finally {
      setSuggestLoading(false);
    }
  };

  const handleSubmit = async () => {
    const isValid =
      form.title &&
      form.productType &&
      form.vehicleTypes.length > 0 &&
      form.quantity &&
      form.weight &&
      form.volume &&
      form.price &&
      form.pickup &&
      form.delivery &&
      form.date &&
      form.time &&
      form.priority;

    if (!isValid) {
      toastError("Please fill in all fields, select a product type and at least one vehicle type.");
      return;
    }
    if (!isValidCity(form.pickup)) {
      toastError(`"${form.pickup}" is not a valid Algerian city. Please choose from the list.`);
      return;
    }
    if (!isValidCity(form.delivery)) {
      toastError(`"${form.delivery}" is not a valid Algerian city. Please choose from the list.`);
      return;
    }

    const volume   = Number(form.volume);
    const weight   = Number(form.weight);
    const price    = Number(form.price);
    const quantity = Number(form.quantity);

    if (
      !Number.isFinite(volume) || !Number.isFinite(weight) ||
      !Number.isFinite(price)  || !Number.isFinite(quantity) ||
      volume <= 0 || weight <= 0 || price <= 0 || quantity <= 0
    ) {
      toastError("Weight, volume, price and quantity must be positive numbers.");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) { toastError("Please login first."); return; }

    try {
      setLoading(true); setSuccess(false);

      const photoData = photos[0] ? await uploadPhoto(photos[0]) : null;

      const vehiclePart  = form.vehicleTypes.length > 0 ? `Vehicles: ${form.vehicleTypes.join(", ")}` : "";
      const quantityPart = quantity > 0 ? `Quantity: ${quantity}` : "";
      const descPart     = form.description.trim();

      const special_Information = [vehiclePart, quantityPart, descPart].filter(Boolean).join(" | ") || null;

      const payload = {
        title:              form.title.trim(),
        product_Type:           form.productType,
        photo:              photoData,
        origin:             form.pickup.trim(),
        destination:        form.delivery.trim(),
        possible_Veh:       form.vehicleTypes[0] || "",
        quantity,
        volume,
        weight,
        price,
        date:               form.date,
        time:               form.time,
        priority:           form.priority,
        special_Information,
      };

      const createdShipment = await createShipment(payload);

      setSuccess(true);
      toastSuccess("Shipment created", { description: "Your shipment is now available in the list." });
      setForm({
        title: "", productType: "", vehicleTypes: [], quantity: "",
        weight: "", volume: "", price: "",
        pickup: "", delivery: "", date: "", time: "", priority: "Normal", description: "",
      });
      setPhotos([]);
      setSuggestData({ trucks: [], routes: [] });

      const createdId = createdShipment?.shipment_ID ?? createdShipment?.id ?? createdShipment?._id;
      if (onCreated && createdId != null) onCreated(createdId);
    } catch (err) {
      toastError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="cs-screen">
      <div className={`cs-container ${mounted ? "cs-container--visible" : ""}`}>

        {/* ── Header ── */}
        <div className="cs-header">
          <button className="cs-back-btn" onClick={onBack} type="button">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <h2 className="cs-title">Create Shipment</h2>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>

            {/* Suggest Button — disabled until both pickup & delivery are valid cities */}
            <button
              type="button"
              className="cs-suggest-btn"
              onClick={handleSuggestClick}
              disabled={!canSuggest || suggestLoading}
              title={
                !canSuggest
                  ? "Enter valid pickup and delivery cities first"
                  : "View suggested drivers and routes"
              }
              style={{ opacity: canSuggest ? 1 : 0.4, cursor: canSuggest ? "pointer" : "not-allowed" }}
            >
              {suggestLoading ? (
                <span style={{ fontSize: 12 }}>…</span>
              ) : (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="2" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              )}
              {suggestLoading ? "Loading…" : "Suggest"}
            </button>

            <ThemeToggle />
          </div>
        </div>

        <div className="cs-body">

          {/* ── Section: Shipment Info ── */}
          <div className="cs-section-header">
            <span className="cs-section-dot" />
            <span className="cs-section-label">SHIPMENT INFORMATION</span>
          </div>

          {/* Product Type */}
          <div className="cs-field">
            <label className="cs-label">Title</label>
            <input
              className="cs-input" type="text" placeholder="Shipment title"
              value={form.title} onChange={e => handleChange("title", e.target.value)}
            />
          </div>

          {/* Product Type */}
          <div className="cs-field">
            <label className="cs-label">
              Product Type
              <span className="cs-label-hint">Select one</span>
            </label>
            <ChipGrid
              options={CARGO_TYPES}
              selected={form.productType}
              onToggle={handleProductType}
              labelKey="product"
              subKey="vehicleFr"
              iconKey="icon"
              single={true}
            />
          </div>

          {/* Vehicle Type */}
          <div className="cs-field">
            <label className="cs-label">
              Possible Vehicles
              <span className="cs-label-hint">Select one or more</span>
            </label>
            <ChipGrid
              options={VEHICLE_TYPES}
              selected={form.vehicleTypes}
              onToggle={handleVehicleToggle}
              labelKey="vehicle"
              subKey="vehicleFr"
              iconKey="icon"
              single={false}
            />
            {form.vehicleTypes.length > 0 && (
              <div className="cs-selected-vehicles">
                {form.vehicleTypes.map(v => {
                  const found = VEHICLE_TYPES.find(vt => vt.vehicle === v);
                  return (
                    <span key={v} className="cs-vehicle-tag">
                      {found?.icon} {v}
                      <button type="button" className="cs-vehicle-tag-remove" onClick={() => handleVehicleToggle(v)}>×</button>
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quantity */}
          <div className="cs-field">
            <label className="cs-label">Quantity (units)</label>
            <div className="cs-input-suffix-wrap">
              <input
                className="cs-input" type="number" min="1" placeholder="0"
                value={form.quantity} onChange={e => handleChange("quantity", e.target.value)}
              />
              <span className="cs-suffix">PCS</span>
            </div>
          </div>

          {/* Weight + Volume */}
          <div className="cs-field-row">
            <div className="cs-field cs-field--half">
              <label className="cs-label">Weight (kg)</label>
              <div className="cs-input-suffix-wrap">
                <input
                  className="cs-input" type="number" placeholder="0.0"
                  value={form.weight} onChange={e => handleChange("weight", e.target.value)}
                />
                <span className="cs-suffix">KG</span>
              </div>
            </div>
            <div className="cs-field cs-field--half">
              <label className="cs-label">Volume (m³)</label>
              <div className="cs-input-suffix-wrap">
                <input
                  className="cs-input" type="number" placeholder="0.0"
                  value={form.volume} onChange={e => handleChange("volume", e.target.value)}
                />
                <span className="cs-suffix">M³</span>
              </div>
            </div>
          </div>

          {/* Price */}
          <div className="cs-field">
            <label className="cs-label">Price (DZD)</label>
            <div className="cs-input-suffix-wrap">
              <input
                className="cs-input" type="number" min="0" step="0.01" placeholder="0.00"
                value={form.price} onChange={e => handleChange("price", e.target.value)}
              />
              <span className="cs-suffix">DZD</span>
            </div>
          </div>

          {/* Priority */}
          <div className="cs-field">
            <label className="cs-label">Priority</label>
            <div className="cs-select-wrap">
              <select className="cs-select" value={form.priority} onChange={e => handleChange("priority", e.target.value)}>
                {priorities.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
              <svg className="cs-select-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>

          {/* Description */}
          <div className="cs-field">
            <label className="cs-label">Description / Special Information</label>
            <textarea
              className="cs-input cs-textarea" rows={3}
              placeholder="Any fragile notes, handling instructions, or extra details"
              value={form.description} onChange={e => handleChange("description", e.target.value)}
            />
          </div>

          {/* Photos */}
          <div className="cs-field">
            <label className="cs-label" htmlFor="cs-photos">Photos</label>
            <label className="cs-upload-box" htmlFor="cs-photos">
              <span className="cs-upload-main">Upload photos</span>
            </label>
            <input
              id="cs-photos" className="cs-file-input"
              type="file" accept="image/*" multiple
              onChange={handlePhotosChange}
            />
            {photos.length > 0 && (
              <p className="cs-upload-selected">{photos.length} photo(s) selected</p>
            )}
          </div>

          {/* ── Section: Logistics & Schedule ── */}
          <div className="cs-section-header">
            <span className="cs-section-dot" />
            <span className="cs-section-label">LOGISTICS & SCHEDULE</span>
          </div>

          <div className="cs-field">
            <label className="cs-label">
              Pickup Location
              {canSuggest && (
                <span className="cs-label-hint" style={{ color: "#22c55e" }}>
                  ✓ Cities ready — Suggest is enabled
                </span>
              )}
            </label>
            <CityAutocomplete
              value={form.pickup}
              onChange={v => handleChange("pickup", v)}
              placeholder="Source address"
            />
          </div>

          <div className="cs-field">
            <label className="cs-label">Delivery Location</label>
            <CityAutocomplete
              value={form.delivery}
              onChange={v => handleChange("delivery", v)}
              placeholder="Destination address"
            />
          </div>

          <div className="cs-schedule-card">
            <div className="cs-schedule-header">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="4" width="18" height="18" rx="2" stroke="#22c55e" strokeWidth="2" />
                <line x1="16" y1="2" x2="16" y2="6" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" />
                <line x1="8" y1="2" x2="8" y2="6" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" />
                <line x1="3" y1="10" x2="21" y2="10" stroke="#22c55e" strokeWidth="2" />
              </svg>
              <span className="cs-schedule-title">Schedule Pickup</span>
            </div>
            <div className="cs-schedule-row">
              <div className="cs-schedule-field">
                <label className="cs-schedule-label">DATE</label>
                <input className="cs-schedule-input" type="date" value={form.date} onChange={e => handleChange("date", e.target.value)} />
              </div>
              <div className="cs-schedule-field">
                <label className="cs-schedule-label">TIME</label>
                <input className="cs-schedule-input" type="time" value={form.time} onChange={e => handleChange("time", e.target.value)} />
              </div>
            </div>
          </div>

        </div>

        {/* ── Footer ── */}
        <div className="cs-footer">
          {success && <div className="cs-feedback cs-feedback--success">Shipment posted successfully!</div>}
          <button className="cs-submit-btn" onClick={handleSubmit} disabled={loading}>
            {loading ? "Posting…" : "Post Shipment"}
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

      </div>

      {/* ── Suggested Sheet ── */}
      <SuggestedSheet
        visible={showSuggested}
        onClose={() => setShowSuggested(false)}
        onApply={handleSuggestedApply}
        trucks={suggestData.trucks}
        routes={suggestData.routes}
        loading={suggestLoading}
      />
    </div>
  );
}
