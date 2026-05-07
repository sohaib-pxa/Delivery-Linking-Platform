import React, { useState, useEffect, useRef } from "react";
import ThemeToggle from "./ThemeToggle";
import "./Createshipment.css";
import { createShipment } from "./services/shipmentService";
import { uploadPhoto } from "./services/uploadService";
import { toastError, toastSuccess } from "./services/toastService";
import { ALGERIAN_CITIES as algerianCities } from "./constants/algerianCities";

const CARGO_TYPES = [
  { product: "Small Parcels", vehicleFr: "Camionnette", icon: "📦" },
  { product: "Furniture", vehicleFr: "Fourgon", icon: "🛋️" },
  { product: "Electronics / Fragile", vehicleFr: "Fourgon Fermé", icon: "📺" },
  { product: "Perishables / Food", vehicleFr: "Frigo", icon: "🧊" },
  { product: "Agricultural Products", vehicleFr: "Maraîcher", icon: "🌾" },
  { product: "Construction Materials", vehicleFr: "Camion à ridelles", icon: "🏗️" },
  { product: "Industrial / Bulk", vehicleFr: "Semi-remorque", icon: "🏭" },
  { product: "Liquids & Chemicals", vehicleFr: "Citerne", icon: "🛢️" },
  { product: "Livestock", vehicleFr: "Camion à Bétail", icon: "🐄" },
  { product: "Towing & Recovery", vehicleFr: "Dépanneuse", icon: "🔧" },
];

const VEHICLE_TYPES = [
  { vehicle: "Small Van", vehicleFr: "Camionnette", icon: "🚐" },
  { vehicle: "Fourgon", vehicleFr: "Fourgon", icon: "🚚" },
  { vehicle: "Closed Box Van", vehicleFr: "Fourgon Fermé", icon: "🚛" },
  { vehicle: "Refrigerated Truck", vehicleFr: "Frigo", icon: "❄️" },
  { vehicle: "Open-Slat Truck", vehicleFr: "Maraîcher", icon: "🌿" },
  { vehicle: "Dropside Truck", vehicleFr: "Camion à ridelles", icon: "🏗️" },
  { vehicle: "Semi-trailer", vehicleFr: "Semi-remorque", icon: "🚜" },
  { vehicle: "Tanker", vehicleFr: "Citerne", icon: "🛢️" },
  { vehicle: "Livestock Carrier", vehicleFr: "Camion à Bétail", icon: "🐄" },
  { vehicle: "Tow Truck", vehicleFr: "Dépanneuse", icon: "🔧" },
  { vehicle: "Flatbed Truck", vehicleFr: "Plateau", icon: "🛻" },
  { vehicle: "Tipper Truck", vehicleFr: "Benne", icon: "⛏️" },
  { vehicle: "Crane Truck", vehicleFr: "Camion Grue", icon: "🏗️" },
  { vehicle: "Concrete Mixer", vehicleFr: "Toupie / Malaxeur", icon: "🔄" },
  { vehicle: "Car Transporter", vehicleFr: "Porte-voiture", icon: "🚗" },
  { vehicle: "Motorcycle Courier", vehicleFr: "Coursier Moto", icon: "🏍️" },
  { vehicle: "Pickup Truck", vehicleFr: "Pick-up", icon: "🛻" },
  { vehicle: "Container Truck", vehicleFr: "Porte-conteneur", icon: "📦" },
  { vehicle: "Bulk Carrier", vehicleFr: "Vrac", icon: "⚙️" },
  { vehicle: "Medical Transport", vehicleFr: "Transport Médical", icon: "🏥" },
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

const CityAutocomplete = ({ value, onChange, placeholder }) => {
  const [inputValue, setInputValue] = useState(value || "");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => setInputValue(value || ""), [value]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setShowSuggestions(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleInputChange = (e) => {
    const v = e.target.value;
    setInputValue(v);
    setSelectedIndex(-1);

    if (v.length > 0) {
      setSuggestions(algerianCities.filter((c) => c.toLowerCase().includes(v.toLowerCase())).slice(0, 10));
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
    onChange(v);
  };

  const handleSelectCity = (city) => {
    setInputValue(city);
    setSuggestions([]);
    setShowSuggestions(false);
    onChange(city);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (!showSuggestions || !suggestions.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((p) => (p + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((p) => (p - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === "Enter" && selectedIndex >= 0) {
      e.preventDefault();
      handleSelectCity(suggestions[selectedIndex]);
    } else if (e.key === "Escape") {
      setShowSuggestions(false);
    }
  };

  return (
    <div className="city-autocomplete-cs" ref={wrapperRef}>
      <input
        ref={inputRef}
        type="text"
        className="cs-input"
        placeholder={placeholder}
        value={inputValue}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        onFocus={() => inputValue.length > 0 && setShowSuggestions(true)}
        autoComplete="off"
      />

      {showSuggestions && suggestions.length > 0 && (
        <ul className="city-suggestions-cs">
          {suggestions.map((city, i) => (
            <li
              key={city}
              className={`city-suggestion-item-cs ${i === selectedIndex ? "selected" : ""}`}
              onClick={() => handleSelectCity(city)}
            >
              {city}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const ChipGrid = ({ options, selected, onToggle, labelKey, subKey, iconKey, single = false }) => (
  <div className="cs-chip-grid">
    {options.map((opt) => {
      const val = opt[labelKey];
      const active = single ? selected === val : selected.includes(val);
      return (
        <button
          key={val}
          type="button"
          className={`cs-chip${active ? " cs-chip--active" : ""}`}
          onClick={() => onToggle(val)}
        >
          <span className="cs-chip-icon">{opt[iconKey]}</span>
          <span className="cs-chip-label">{val}</span>
          {opt[subKey] && <span className="cs-chip-sub">{opt[subKey]}</span>}
        </button>
      )}
    </div>
  );
};

export default function CreateShipment({ onBack, onCreated, onNavigate }) {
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

  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 30);
    return () => clearTimeout(t);
  }, []);

  const handleChange = (field, value) => setForm((p) => ({ ...p, [field]: value }));
  const handlePhotosChange = (e) => setPhotos(Array.from(e.target.files || []).slice(0, 5));

  const handleProductType = (val) =>
    setForm((p) => ({ ...p, productType: p.productType === val ? "" : val }));

  const handleVehicleToggle = (val) =>
    setForm((p) => ({
      ...p,
      vehicleTypes: p.vehicleTypes.includes(val) ? p.vehicleTypes.filter((v) => v !== val) : [...p.vehicleTypes, val],
    }));

  const handleSidebarNav = (screen) => {
    if (onNavigate) {
      onNavigate(screen);
    }
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      setSuccess(false);

      const photoData = photos[0] ? await uploadPhoto(photos[0]) : null;

      const payload = {
        title: form.title.trim(),
        product_Type: form.productType,
        photo: photoData,
        origin: form.pickup.trim(),
        destination: form.delivery.trim(),
        possible_Veh: form.vehicleTypes[0] || "",
        quantity: Number(form.quantity),
        volume: Number(form.volume),
        weight: Number(form.weight),
        price: Number(form.price),
        date: form.date,
        time: form.time,
        priority: form.priority,
        special_Information: form.description?.trim() || null,
      };

      const created = await createShipment(payload);
      setSuccess(true);
      toastSuccess("Shipment created");
      const createdId = created?.shipment_ID ?? created?.id ?? created?._id;
      if (onCreated && createdId != null) onCreated(createdId);
    } catch (e) {
      toastError(e?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="cs-screen">
      <div className="cs-desktop-layout">
        {/* Desktop Sidebar */}
        <aside className="cs-desktop-sidebar">
          <div className="cs-side-card">
            <div className="cs-side-avatar">BS</div>
            <div className="cs-side-name">Bouanani Sohaib</div>
            <div className="cs-side-email">s.bouanani@gmail.com</div>
          </div>

          <div className="cs-side-nav">
            <button type="button" className="cs-side-link" onClick={() => handleSidebarNav("dashboard")}>
              Dashboard
            </button>
            <button type="button" className="cs-side-link active" onClick={() => handleSidebarNav("shipments")}>
              Shipments
            </button>
            <button type="button" className="cs-side-link" onClick={() => handleSidebarNav("routes")}>
              Routes
            </button>
            <button type="button" className="cs-side-link" onClick={() => handleSidebarNav("vehicle")}>
              Vehicles
            </button>
            <button type="button" className="cs-side-link" onClick={() => handleSidebarNav("chat")}>
              Chat
            </button>
            <button type="button" className="cs-side-link" onClick={() => handleSidebarNav("profile")}>
              Toolbox
            </button>
            <button type="button" className="cs-side-link" onClick={() => handleSidebarNav("subscription")}>
              Subscription
            </button>
            <button type="button" className="cs-side-link" onClick={() => handleSidebarNav("profileSettings")}>
              Settings
            </button>
          </div>

          <div className="cs-side-support">
            <p><b>Need help?</b><br />Support 24/7</p>
            <button type="button">Contact</button>
          </div>
        </aside>

        {/* Main Container */}
        <div className={`cs-container ${mounted ? "cs-container--visible" : ""}`}>
          <div className="cs-header">
            <button className="cs-back-btn" onClick={onBack} type="button">‹</button>
            <h2 className="cs-title">Create Shipment</h2>

            <div className="cs-header-right">
              <button className="cs-suggest-btn" type="button">Suggest</button>
              <ThemeToggle />
            </div>
          </div>

          <div className="cs-body">
            <div className="cs-desktop-grid">
              {/* Left main column */}
              <div className="cs-main-column">
                <div className="cs-section-header">
                  <span className="cs-section-dot" />
                  <span className="cs-section-label">SHIPMENT INFORMATION</span>
                </div>

                <div className="cs-field">
                  <label className="cs-label">Title</label>
                  <input className="cs-input" value={form.title} onChange={(e) => handleChange("title", e.target.value)} placeholder="Shipment title" />
                </div>

                <div className="cs-field">
                  <label className="cs-label">Product Type <span className="cs-label-hint">SELECT ONE</span></label>
                  <ChipGrid
                    options={CARGO_TYPES}
                    selected={form.productType}
                    onToggle={handleProductType}
                    labelKey="product"
                    subKey="vehicleFr"
                    iconKey="icon"
                    single
                  />
                </div>

                <div className="cs-field">
                  <label className="cs-label">Possible Vehicles <span className="cs-label-hint">SELECT ONE OR MORE</span></label>
                  <ChipGrid
                    options={VEHICLE_TYPES}
                    selected={form.vehicleTypes}
                    onToggle={handleVehicleToggle}
                    labelKey="vehicle"
                    subKey="vehicleFr"
                    iconKey="icon"
                  />
                </div>
              </div>

              {/* Right column */}
              <div className="cs-right-column">
                <div className="cs-field">
                  <label className="cs-label">Quantity (units)</label>
                  <div className="cs-input-suffix-wrap">
                    <input className="cs-input" value={form.quantity} onChange={(e) => handleChange("quantity", e.target.value)} placeholder="0" />
                    <span className="cs-suffix">PCS</span>
                  </div>
                </div>

                <div className="cs-field-row">
                  <div className="cs-field--half">
                    <label className="cs-label">Weight (kg)</label>
                    <div className="cs-input-suffix-wrap">
                      <input className="cs-input" value={form.weight} onChange={(e) => handleChange("weight", e.target.value)} placeholder="0.0" />
                      <span className="cs-suffix">KG</span>
                    </div>
                  </div>
                  <div className="cs-field--half">
                    <label className="cs-label">Volume (m³)</label>
                    <div className="cs-input-suffix-wrap">
                      <input className="cs-input" value={form.volume} onChange={(e) => handleChange("volume", e.target.value)} placeholder="0.0" />
                      <span className="cs-suffix">M³</span>
                    </div>
                  </div>
                </div>

                <div className="cs-field">
                  <label className="cs-label">Price (DZD)</label>
                  <div className="cs-input-suffix-wrap">
                    <input className="cs-input" value={form.price} onChange={(e) => handleChange("price", e.target.value)} placeholder="0.00" />
                    <span className="cs-suffix">DZD</span>
                  </div>
                </div>

                <div className="cs-field">
                  <label className="cs-label">Priority</label>
                  <select className="cs-select" value={form.priority} onChange={(e) => handleChange("priority", e.target.value)}>
                    {priorities.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>

                <div className="cs-field">
                  <label className="cs-label">Description / Special Information</label>
                  <textarea className="cs-input cs-textarea" value={form.description} onChange={(e) => handleChange("description", e.target.value)} placeholder="Any fragile notes..." />
                </div>

                <div className="cs-field">
                  <label className="cs-label">Photos</label>
                  <label className="cs-upload-box" htmlFor="cs-photo">
                    <span className="cs-upload-main">Upload photos</span>
                  </label>
                  <input id="cs-photo" className="cs-file-input" type="file" multiple accept="image/*" onChange={handlePhotosChange} />
                </div>

                <div className="cs-section-header">
                  <span className="cs-section-dot" />
                  <span className="cs-section-label">LOGISTICS &amp; SCHEDULE</span>
                </div>

                <div className="cs-field">
                  <label className="cs-label">Pickup Location</label>
                  <CityAutocomplete value={form.pickup} onChange={(v) => handleChange("pickup", v)} placeholder="Source address" />
                </div>

                <div className="cs-field">
                  <label className="cs-label">Delivery Location</label>
                  <CityAutocomplete value={form.delivery} onChange={(v) => handleChange("delivery", v)} placeholder="Destination address" />
                </div>

                <div className="cs-schedule-card">
                  <div className="cs-schedule-header">
                    <div className="cs-schedule-title">Schedule Pickup</div>
                  </div>
                  <div className="cs-schedule-row">
                    <div className="cs-schedule-field">
                      <div className="cs-schedule-label">DATE</div>
                      <input className="cs-schedule-input" type="date" value={form.date} onChange={(e) => handleChange("date", e.target.value)} />
                    </div>
                    <div className="cs-schedule-field">
                      <div className="cs-schedule-label">TIME</div>
                      <input className="cs-schedule-input" type="time" value={form.time} onChange={(e) => handleChange("time", e.target.value)} />
                    </div>
                  </div>
                </div>

                {success && <div style={{ color: "green", fontWeight: 700 }}>Shipment posted successfully!</div>}
              </div>
            </div>
          </div>

          <div className="cs-footer">
            <button className="cs-submit-btn" onClick={handleSubmit} disabled={loading}>
              {loading ? "Posting..." : "Post Shipment"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}